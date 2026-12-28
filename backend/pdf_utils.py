"""PDF text extraction."""

import io

from pypdf import PdfReader


class PDFExtractionError(ValueError):
    """The PDF can't be used; the message is safe to show to the user."""


def extract_text(data: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(data))
        # Some PDFs are encrypted with an empty password and open normally in viewers.
        locked = reader.is_encrypted and not reader.decrypt("")
        text = "" if locked else "\n".join(p.extract_text() or "" for p in reader.pages)
    except Exception as exc:  # malformed PDFs make pypdf raise many exception types
        raise PDFExtractionError(
            "Could not read the PDF. The file may be corrupted."
        ) from exc

    if locked:
        raise PDFExtractionError("The PDF is password-protected. Please upload an unlocked copy.")
    if not text.strip():
        raise PDFExtractionError(
            "No text found in the PDF. Scanned or image-only resumes are not supported."
        )
    return text
