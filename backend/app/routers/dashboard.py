from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, select

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user
from app.routers.papers import _paper_to_out

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard", response_model=schemas.DashboardStats)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper_ids_subq = (
        select(models.Paper.id).where(models.Paper.user_id == current_user.id)
    )

    total_papers = db.query(func.count(models.Paper.id)).filter(
        models.Paper.user_id == current_user.id
    ).scalar() or 0

    total_analyses = db.query(func.count(models.Analysis.id)).filter(
        models.Analysis.paper_id.in_(paper_ids_subq)
    ).scalar() or 0

    total_flashcards = db.query(func.count(models.Flashcard.id)).filter(
        models.Flashcard.paper_id.in_(paper_ids_subq)
    ).scalar() or 0

    total_quizzes = db.query(func.count(models.Quiz.id)).filter(
        models.Quiz.paper_id.in_(paper_ids_subq)
    ).scalar() or 0

    recent_papers = (
        db.query(models.Paper)
        .filter(models.Paper.user_id == current_user.id)
        .order_by(models.Paper.upload_date.desc())
        .limit(5)
        .all()
    )

    return schemas.DashboardStats(
        total_papers=total_papers,
        total_analyses=total_analyses,
        total_flashcards=total_flashcards,
        total_quizzes=total_quizzes,
        recent_papers=[_paper_to_out(p, db) for p in recent_papers],
    )
