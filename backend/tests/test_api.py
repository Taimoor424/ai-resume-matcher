import io

import pytest
from fastapi.testclient import TestClient
from pypdf import PdfReader, PdfWriter

from main import MAX_FILE_BYTES, app, parse_origins
from pdf_factory import make_pdf

client = TestClient(app)

RESUME = """Backend Engineer
Built REST APIs with Python and FastAPI.
Designed SQL schemas in PostgreSQL."""
JOB = "Backend engineer with Python, FastAPI and SQL. Docker, AWS and Kubernetes required."


def post(data=None, name="resume.pdf", job=JOB):
    return client.post(
        "/api/analyze",
        files={"file": (name, make_pdf(RESUME) if data is None else data)},
        data={"job_description": job},
    )


def encrypted_pdf(password: str) -> bytes:
    writer = PdfWriter(clone_from=PdfReader(io.BytesIO(make_pdf(RESUME))))
    writer.encrypt(user_password=password, owner_password="owner", algorithm="AES-256")
    buffer = io.BytesIO()
    writer.write(buffer)
    return buffer.getvalue()


def test_success_matches_contract():
    response = post()
    assert response.status_code == 200
    body = response.json()
    assert set(body) == {
        "match_score", "matched_keywords", "missing_keywords", "word_count", "summary_feedback",
    }
    assert 0 < body["match_score"] < 100
    assert body["matched_keywords"] == ["backend", "engineer", "python", "fastapi", "sql"]
    assert body["missing_keywords"] == ["docker", "aws", "kubernetes"]
    assert body["word_count"] == len(RESUME.split())


def test_uppercase_extension_accepted():
    assert post(name="CV.PDF").status_code == 200


def test_pdf_encrypted_with_empty_password_accepted():
    assert post(encrypted_pdf("")).status_code == 200


@pytest.mark.parametrize(
    ("kwargs", "message"),
    [
        ({"name": "resume.docx"}, "Only PDF"),
        ({"data": b""}, "file is empty"),
        ({"data": b"not really a pdf"}, "corrupted"),
        ({"data": make_pdf("")}, "No text found"),
        ({"data": encrypted_pdf("secret")}, "password-protected"),
        ({"data": b"x" * (MAX_FILE_BYTES + 1)}, "too large"),
        ({"job": "   "}, "cannot be empty"),
        ({"job": "the and of"}, "meaningful text"),
    ],
    ids=["extension", "empty", "corrupt", "no-text", "locked", "large", "blank-job", "stopwords"],
)
def test_invalid_input_returns_400(kwargs, message):
    response = post(**kwargs)
    assert response.status_code == 400
    assert message in response.json()["detail"]


def test_missing_fields_return_400():
    response = client.post("/api/analyze")
    assert response.status_code == 400
    assert "file" in response.json()["detail"]
    assert "job_description" in response.json()["detail"]


@pytest.mark.parametrize(
    ("origin", "allowed"), [("http://localhost:5173", True), ("http://evil.test", False)]
)
def test_cors(origin, allowed):
    response = client.options(
        "/api/analyze",
        headers={"Origin": origin, "Access-Control-Request-Method": "POST"},
    )
    assert (response.headers.get("access-control-allow-origin") == origin) is allowed


def test_parse_origins():
    assert parse_origins("https://a.vercel.app/, http://localhost:5173,") == [
        "https://a.vercel.app",
        "http://localhost:5173",
    ]
