"""Resume / job description matching with TF-IDF and cosine similarity."""

import re
import unicodedata

from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

TOP_KEYWORDS = 15

# Words found in nearly every job posting that say nothing about the actual skills.
JOB_POSTING_FILLER = frozenset(
    """
    ability able applicant apply benefits bonus candidate candidates company
    day degree equivalent excellent experience experienced familiar familiarity
    good great help hiring ideal include includes including job join knowledge
    looking minimum must need needed nice opportunity plus position preferred
    proficiency proficient proven qualifications related relevant required
    requirements responsibilities responsible role salary seeking skill skills
    solid strong team teams understanding use used using want work working year
    years
    """.split()
)
STOP_WORDS = (ENGLISH_STOP_WORDS - {"system"}) | JOB_POSTING_FILLER

URL_OR_EMAIL = re.compile(r"https?://\S+|www\.\S+|\S+@\S+\.\S+")

# "you'll" -> "you", "company's" -> "company"; "don't" and the like are dropped whole.
NEGATION = re.compile(r"\b\w+n['\u2019]t\b")
CONTRACTION_ENDING = re.compile(r"(?<=\w)['\u2019](?:ll|re|ve|s|d|m)\b")

# Technical terms that plain punctuation stripping would destroy come first.
TOKEN = re.compile(
    r"""
      ci/cd
    | scikit-learn
    | (?<!\w)\.net\b
    | [a-z][a-z0-9]*\.(?:js|net|io)\b   # node.js, asp.net, socket.io
    | [a-z0-9]+[+#]*                    # python, c++, c#
    """,
    re.VERBOSE,
)


class EmptyTextError(ValueError):
    """The job description has no meaningful words left after cleaning."""


def tokenize(text: str) -> list[str]:
    """Lowercase, strip punctuation, and drop stopwords, numbers and single letters."""
    # NFKC expands ligatures (e.g. the single "fi" glyph) that PDFs often contain.
    text = unicodedata.normalize("NFKC", text).lower()
    text = URL_OR_EMAIL.sub(" ", text)
    text = CONTRACTION_ENDING.sub("", NEGATION.sub(" ", text))
    return [
        token
        for token in TOKEN.findall(text)
        if len(token) > 1 and token not in STOP_WORDS and re.search(r"[a-z]", token)
    ]


def _merge_plurals(tokens: list[str], vocabulary: set[str]) -> list[str]:
    """Turn "apis" into "api", but only if "api" is itself used in either text.

    The vocabulary check keeps words such as "kubernetes" and "aws" intact.
    """
    return [
        t[:-1] if len(t) > 3 and t.endswith("s") and t[:-1] in vocabulary else t
        for t in tokens
    ]


def _vectorizer() -> TfidfVectorizer:
    # Input is already tokenized, so the analyzer passes it through.
    return TfidfVectorizer(analyzer=lambda tokens: tokens)


def compute_match_score(resume_tokens: list[str], job_tokens: list[str]) -> float:
    """Cosine similarity of the two TF-IDF vectors, as a percentage."""
    matrix = _vectorizer().fit_transform([resume_tokens, job_tokens])
    return round(float(cosine_similarity(matrix[0], matrix[1])[0, 0]) * 100, 1)


def extract_keywords(job_tokens: list[str], limit: int = TOP_KEYWORDS) -> list[str]:
    """Highest-weighted job description terms; ties go to the earliest mention.

    Fitted on the job description alone: including the resume would give terms
    it lacks a higher IDF, biasing the list towards missing keywords.
    """
    vectorizer = _vectorizer()
    weights = vectorizer.fit_transform([job_tokens]).toarray()[0]
    # dict.fromkeys de-duplicates in order of appearance, and sorted() is stable.
    return sorted(
        dict.fromkeys(job_tokens),
        key=lambda term: round(weights[vectorizer.vocabulary_[term]], 9),
        reverse=True,
    )[:limit]


def build_feedback(matched: list[str], missing: list[str]) -> str:
    """Summarize keyword coverage, which is easier to act on than raw cosine."""
    coverage = len(matched) / (len(matched) + len(missing))
    if coverage >= 0.7:
        verdict = "Strong match"
    elif coverage >= 0.4:
        verdict = "Moderate match"
    else:
        verdict = "Weak match"

    summary = f"{verdict}: {len(matched)} of {len(matched) + len(missing)} key terms found."
    if missing:
        summary += f" If you have the experience, consider adding: {', '.join(missing[:5])}."
    return summary


def analyze(resume_text: str, job_description: str) -> dict:
    resume_tokens = tokenize(resume_text)
    job_tokens = tokenize(job_description)
    if not job_tokens:
        raise EmptyTextError("The job description does not contain enough meaningful text.")

    vocabulary = set(resume_tokens) | set(job_tokens)
    resume_tokens = _merge_plurals(resume_tokens, vocabulary)
    job_tokens = _merge_plurals(job_tokens, vocabulary)

    resume_terms = set(resume_tokens)
    keywords = extract_keywords(job_tokens)
    matched = [k for k in keywords if k in resume_terms]
    missing = [k for k in keywords if k not in resume_terms]

    return {
        "match_score": compute_match_score(resume_tokens, job_tokens),
        "matched_keywords": matched,
        "missing_keywords": missing,
        "word_count": len(resume_text.split()),
        "summary_feedback": build_feedback(matched, missing),
    }
