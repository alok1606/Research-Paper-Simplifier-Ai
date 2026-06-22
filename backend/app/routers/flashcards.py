from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user
from app.utils import get_owned_paper

router = APIRouter(tags=["flashcards"])


@router.get("/flashcards/{paper_id}", response_model=list[schemas.FlashcardOut])
def get_flashcards(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper = get_owned_paper(paper_id, current_user, db)
    flashcards = (
        db.query(models.Flashcard)
        .filter(models.Flashcard.paper_id == paper.id)
        .order_by(models.Flashcard.id.asc())
        .all()
    )
    return flashcards
