import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user
from app.config import settings
from app.services.pdf_service import extract_text_from_pdf, guess_title_from_text, PDFExtractionError

router = APIRouter(tags=["papers"])

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)


def _paper_to_out(paper: models.Paper, db: Session) -> schemas.PaperOut:
    has_analysis = (
        db.query(models.Analysis).filter(models.Analysis.paper_id == paper.id).first() is not None
    )
    return schemas.PaperOut(
        id=paper.id,
        title=paper.title,
        filename=paper.filename,
        upload_date=paper.upload_date,
        has_analysis=has_analysis,
    )


@router.post("/upload", response_model=schemas.PaperOut, status_code=status.HTTP_201_CREATED)
async def upload_paper(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if file.content_type != "application/pdf" and not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported.",
        )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The uploaded file is empty.")

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File is too large. Maximum size is {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    try:
        extracted_text = extract_text_from_pdf(file_bytes)
    except PDFExtractionError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    safe_filename = f"{uuid.uuid4().hex}_{os.path.basename(file.filename)}"
    file_path = os.path.join(settings.UPLOAD_DIR, safe_filename)
    with open(file_path, "wb") as f:
        f.write(file_bytes)

    title = guess_title_from_text(extracted_text, fallback=file.filename)

    paper = models.Paper(
        user_id=current_user.id,
        title=title,
        filename=safe_filename,
        extracted_text=extracted_text,
    )
    db.add(paper)
    db.commit()
    db.refresh(paper)

    return _paper_to_out(paper, db)


@router.get("/papers", response_model=list[schemas.PaperOut])
def list_papers(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    papers = (
        db.query(models.Paper)
        .filter(models.Paper.user_id == current_user.id)
        .order_by(models.Paper.upload_date.desc())
        .all()
    )
    return [_paper_to_out(p, db) for p in papers]


@router.get("/papers/{paper_id}", response_model=schemas.PaperDetailOut)
def get_paper(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    paper = (
        db.query(models.Paper)
        .filter(models.Paper.id == paper_id, models.Paper.user_id == current_user.id)
        .first()
    )
    if not paper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Paper not found.")

    base = _paper_to_out(paper, db)
    preview = paper.extracted_text[:600]
    return schemas.PaperDetailOut(**base.model_dump(), extracted_text_preview=preview)
