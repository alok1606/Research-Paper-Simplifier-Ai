import fitz  # PyMuPDF

MIN_EXTRACTED_CHARS = 50
MAX_EXTRACTED_CHARS = 120_000  # keep prompt size sane for the Gemini call


class PDFExtractionError(Exception):
    pass


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from a PDF's bytes. Raises PDFExtractionError on failure."""
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:  # noqa: BLE001
        raise PDFExtractionError("The file could not be opened. It may be corrupted or not a valid PDF.") from exc

    if doc.is_encrypted:
        doc.close()
        raise PDFExtractionError("This PDF is password-protected. Please upload an unlocked PDF.")

    if doc.page_count == 0:
        doc.close()
        raise PDFExtractionError("This PDF has no pages.")

    chunks: list[str] = []
    for page in doc:
        chunks.append(page.get_text("text"))
    doc.close()

    text = "\n".join(chunks).strip()

    if len(text) < MIN_EXTRACTED_CHARS:
        raise PDFExtractionError(
            "Could not extract readable text from this PDF. It may be a scanned image without OCR text."
        )

    if len(text) > MAX_EXTRACTED_CHARS:
        text = text[:MAX_EXTRACTED_CHARS]

    return text


def guess_title_from_text(text: str, fallback: str) -> str:
    """Best-effort guess of the paper title: first non-trivial line of the document."""
    for line in text.splitlines():
        candidate = line.strip()
        if 8 <= len(candidate) <= 200 and not candidate.lower().startswith("abstract"):
            return candidate
    return fallback
