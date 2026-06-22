import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user
from app.utils import get_owned_paper
from app.services.gemini_service import analyze_paper, GeminiServiceError

router = APIRouter(tags=["analysis"])


def _analysis_to_out(analysis: models.Analysis) -> schemas.AnalysisOut:
    return schemas.AnalysisOut(
        id=analysis.id,
        paper_id=analysis.paper_id,
        summary=analysis.summary or "",
        easy_explanation=analysis.easy_explanation or "",
        key_concepts=json.loads(analysis.key_concepts or "[]"),
        important_findings=json.loads(analysis.important_findings or "[]"),
        methodology=analysis.methodology or "",
        limitations=json.loads(analysis.limitations or "[]"),
        future_scope=json.loads(analysis.future_scope or "[]"),
        study_notes=json.loads(analysis.study_notes or "[]"),
        created_at=analysis.created_at,
    )


@router.post("/analyze/{paper_id}", response_model=schemas.AnalyzeResponse)
def analyze(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper = get_owned_paper(paper_id, current_user, db)

    try:
        result = analyze_paper(paper.extracted_text)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    # Replace any previous analysis/flashcards/quiz for this paper (re-analyze = fresh results)
    db.query(models.Analysis).filter(models.Analysis.paper_id == paper.id).delete()
    db.query(models.Flashcard).filter(models.Flashcard.paper_id == paper.id).delete()
    db.query(models.Quiz).filter(models.Quiz.paper_id == paper.id).delete()

    analysis = models.Analysis(
        paper_id=paper.id,
        summary=result["summary"],
        easy_explanation=result["easy_explanation"],
        key_concepts=json.dumps(result["key_concepts"]),
        important_findings=json.dumps(result["important_findings"]),
        methodology=result["methodology"],
        limitations=json.dumps(result["limitations"]),
        future_scope=json.dumps(result["future_scope"]),
        study_notes=json.dumps(result["study_notes"]),
    )
    db.add(analysis)

    flashcards = [
        models.Flashcard(paper_id=paper.id, question=fc["question"], answer=fc["answer"])
        for fc in result["flashcards"]
    ]
    db.add_all(flashcards)

    quizzes = [
        models.Quiz(
            paper_id=paper.id,
            question=q["question"],
            option_a=q["option_a"],
            option_b=q["option_b"],
            option_c=q["option_c"],
            option_d=q["option_d"],
            correct_answer=q["correct_answer"],
        )
        for q in result["quiz"]
    ]
    db.add_all(quizzes)

    db.commit()
    db.refresh(analysis)

    return schemas.AnalyzeResponse(
        analysis=_analysis_to_out(analysis),
        flashcards=[schemas.FlashcardOut.model_validate(f) for f in flashcards],
        quiz=[schemas.QuizOut.model_validate(q) for q in quizzes],
    )


@router.get("/analysis/{paper_id}", response_model=schemas.AnalysisOut)
def get_analysis(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper = get_owned_paper(paper_id, current_user, db)

    analysis = (
        db.query(models.Analysis)
        .filter(models.Analysis.paper_id == paper.id)
        .order_by(models.Analysis.created_at.desc())
        .first()
    )
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This paper hasn't been analyzed yet. Click Analyze first.",
        )

    return _analysis_to_out(analysis)
