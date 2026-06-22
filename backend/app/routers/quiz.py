from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user
from app.utils import get_owned_paper

router = APIRouter(tags=["quiz"])


@router.get("/quiz/{paper_id}", response_model=list[schemas.QuizOut])
def get_quiz(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper = get_owned_paper(paper_id, current_user, db)
    quiz_items = (
        db.query(models.Quiz)
        .filter(models.Quiz.paper_id == paper.id)
        .order_by(models.Quiz.id.asc())
        .all()
    )
    return quiz_items
