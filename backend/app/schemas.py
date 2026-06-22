import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict, Field


# ---------- Auth ----------

class UserRegister(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Papers ----------

class PaperOut(BaseModel):
    id: int
    title: str
    filename: str
    upload_date: datetime.datetime
    has_analysis: bool = False

    model_config = ConfigDict(from_attributes=True)


class PaperDetailOut(PaperOut):
    extracted_text_preview: str


# ---------- Analysis ----------

class AnalysisOut(BaseModel):
    id: int
    paper_id: int
    summary: str
    easy_explanation: str
    key_concepts: list[str]
    important_findings: list[str]
    methodology: str
    limitations: list[str]
    future_scope: list[str]
    study_notes: list[str]
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)


# ---------- Flashcards ----------

class FlashcardOut(BaseModel):
    id: int
    question: str
    answer: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Quiz ----------

class QuizOut(BaseModel):
    id: int
    question: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_answer: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Combined analyze response ----------

class AnalyzeResponse(BaseModel):
    analysis: AnalysisOut
    flashcards: list[FlashcardOut]
    quiz: list[QuizOut]


# ---------- Dashboard ----------

class DashboardStats(BaseModel):
    total_papers: int
    total_analyses: int
    total_flashcards: int
    total_quizzes: int
    recent_papers: list[PaperOut]
