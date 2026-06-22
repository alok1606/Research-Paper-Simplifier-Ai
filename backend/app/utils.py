from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app import models


def get_owned_paper(paper_id: int, user: models.User, db: Session) -> models.Paper:
    paper = (
        db.query(models.Paper)
        .filter(models.Paper.id == paper_id, models.Paper.user_id == user.id)
        .first()
    )
    if not paper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Paper not found.")
    return paper
