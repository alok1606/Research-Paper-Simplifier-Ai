import json
import re

from groq import Groq

from app.config import settings


class GeminiServiceError(Exception):
    """Raised when the Groq API call fails or returns unusable content."""


_SYSTEM_PROMPT = (
    "You are an expert research assistant that helps students understand academic papers. "
    "You always respond with a single valid JSON object and nothing else: no markdown code "
    "fences, no preamble, no commentary outside the JSON."
)

_RESPONSE_SCHEMA = """
Return a single JSON object with EXACTLY this shape:

{
  "summary": string,
  "easy_explanation": string,
  "key_concepts": string[],
  "important_findings": string[],
  "methodology": string,
  "limitations": string[],
  "future_scope": string[],
  "study_notes": string[],
  "flashcards": [
    { "question": string, "answer": string }
  ],
  "quiz": [
    {
      "question": string,
      "option_a": string,
      "option_b": string,
      "option_c": string,
      "option_d": string,
      "correct_answer": "A" | "B" | "C" | "D"
    }
  ]
}

Rules:
- summary: <= 100 words plain-English summary
- easy_explanation: 150-250 words, simple language for a college student
- key_concepts: 5-8 short bullet strings naming/explaining core concepts
- important_findings: 3-6 bullet strings of key results
- methodology: 1-2 short paragraphs on how the research was conducted
- limitations: 3-5 bullet strings of stated or implied limitations
- future_scope: 3-5 bullet strings of possible future research directions
- study_notes: 6-10 concise bullet strings a student could use to revise
- flashcards: EXACTLY 10 items
- quiz: EXACTLY 10 multiple-choice questions, one unambiguous correct answer each
- Base everything strictly on the provided paper text
- Bullet strings must be under 35 words each
- Output ONLY the JSON object, no code fences, no extra text
"""


def _extract_json(raw: str) -> dict:
    text = raw.strip()
    fence = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
    if fence:
        text = fence.group(1).strip()
    if not text.startswith("{"):
        brace = re.search(r"\{.*\}", text, re.DOTALL)
        if brace:
            text = brace.group(0)
    try:
        return json.loads(text)
    except json.JSONDecodeError as exc:
        raise GeminiServiceError(
            "Groq returned a response that could not be parsed as JSON."
        ) from exc


def _validate(data: dict) -> dict:
    required = [
        "summary", "easy_explanation", "key_concepts", "important_findings",
        "methodology", "limitations", "future_scope", "study_notes",
        "flashcards", "quiz",
    ]
    missing = [k for k in required if k not in data]
    if missing:
        raise GeminiServiceError(
            f"Groq response is missing required fields: {', '.join(missing)}"
        )
    if not isinstance(data["flashcards"], list) or len(data["flashcards"]) == 0:
        raise GeminiServiceError("Groq response did not include any flashcards.")
    if not isinstance(data["quiz"], list) or len(data["quiz"]) == 0:
        raise GeminiServiceError("Groq response did not include any quiz questions.")

    for q in data["quiz"]:
        ans = str(q.get("correct_answer", "")).strip().upper().replace("OPTION ", "").replace(".", "")
        q["correct_answer"] = ans[0] if ans[:1] in ("A", "B", "C", "D") else "A"

    return data


def analyze_paper(paper_text: str) -> dict:
    if not settings.GROQ_API_KEY:
        raise GeminiServiceError(
            "GROQ_API_KEY is not configured. Add it to backend/.env and restart."
        )

    # Groq free tier limit ~12k tokens. Approx 4 chars per token, keep buffer for prompt.
    MAX_CHARS = 8000
    if len(paper_text) > MAX_CHARS:
        paper_text = paper_text[:MAX_CHARS] + "\n\n[Text truncated to fit model limits]"

    client = Groq(api_key=settings.GROQ_API_KEY)

    prompt = (
        f"{_RESPONSE_SCHEMA}\n\n"
        "Here is the research paper text to analyze:\n"
        "-----BEGIN PAPER TEXT-----\n"
        f"{paper_text}\n"
        "-----END PAPER TEXT-----"
    )

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            temperature=0.4,
            max_tokens=4096,
            messages=[
                {"role": "system", "content": _SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            response_format={"type": "json_object"},
        )
    except Exception as exc:
        raise GeminiServiceError(f"Groq API request failed: {exc}") from exc

    raw = response.choices[0].message.content or ""
    if not raw.strip():
        raise GeminiServiceError("Groq returned an empty response. Try analyzing again.")

    return _validate(_extract_json(raw))