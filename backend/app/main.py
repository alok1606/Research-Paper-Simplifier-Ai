from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from app.database import Base, engine
from app.config import settings
from app.routers import auth, papers, analysis, flashcards, quiz, dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Research Paper Simplifier AI",
    description="Upload a research paper PDF and get an AI-generated summary, "
    "flashcards, quiz, and study notes powered by Gemini.",
    version="1.0.0",
)

# NEW
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Invalid request data.", "errors": exc.errors()},
    )


app.include_router(auth.router)
app.include_router(papers.router)
app.include_router(analysis.router)
app.include_router(flashcards.router)
app.include_router(quiz.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Research Paper Simplifier AI API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
