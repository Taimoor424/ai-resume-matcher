"""FastAPI application for the AI Resume & Job Matcher."""

import os

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ml_engine import EmptyTextError, analyze
from pdf_utils import PDFExtractionError, extract_text

# Vercel rejects requests over 4.5 MB, so stay below that with room for the job description.
MAX_FILE_BYTES = 4 * 1024 * 1024


def parse_origins(value: str) -> list[str]:
    """Split a comma-separated list; browsers send origins without a trailing slash."""
    return [origin.strip().rstrip("/") for origin in value.split(",") if origin.strip()]


app = FastAPI(title="AI Resume & Job Matcher")
app.add_middleware(
    CORSMiddleware,
    allow_origins=parse_origins(os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")),
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalysisResponse(BaseModel):
    match_score: float
    matched_keywords: list[str]
    missing_keywords: list[str]
    word_count: int
    summary_feedback: str


@app.exception_handler(RequestValidationError)
async def invalid_request(_: Request, exc: RequestValidationError) -> JSONResponse:
    """Report missing form fields as a 400 with a plain message, like other bad input."""
    fields = ", ".join(str(error["loc"][-1]) for error in exc.errors())
    return JSONResponse(
        status_code=400, content={"detail": f"Missing or invalid field(s): {fields}."}
    )


# A plain `def` runs in a worker thread, so PDF parsing doesn't block the event loop.
@app.post("/api/analyze", response_model=AnalysisResponse)
def analyze_resume(file: UploadFile = File(...), job_description: str = Form(...)) -> dict:
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported.")
    if not job_description.strip():
        raise HTTPException(400, "The job description cannot be empty.")

    data = file.file.read(MAX_FILE_BYTES + 1)
    if not data:
        raise HTTPException(400, "The uploaded file is empty.")
    if len(data) > MAX_FILE_BYTES:
        raise HTTPException(400, "The file is too large. The limit is 4 MB.")

    try:
        return analyze(extract_text(data), job_description)
    except (PDFExtractionError, EmptyTextError) as exc:
        raise HTTPException(400, str(exc)) from exc
