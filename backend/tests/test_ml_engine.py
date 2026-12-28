import pytest

from ml_engine import EmptyTextError, analyze, tokenize


def test_tokenize_keeps_technical_terms():
    text = "C++, C#, .NET, Node.js, CI/CD and scikit-learn. AWS/GCP; 5+ years (Python)."
    assert tokenize(text) == [
        "c++", "c#", ".net", "node.js", "ci/cd", "scikit-learn", "aws", "gcp", "python",
    ]


def test_tokenize_drops_contact_details_and_expands_ligatures():
    assert tokenize("me@mail.com https://x.dev/cv \ufb01nance") == ["finance"]


@pytest.mark.parametrize("apostrophe", ["'", "\u2019"])
def test_tokenize_leaves_no_contraction_fragments(apostrophe):
    text = "You'll lead, we've grown, don't wait: our client's Python"
    assert tokenize(text.replace("'", apostrophe)) == ["lead", "grown", "wait", "client", "python"]


def test_identical_text_scores_100():
    result = analyze("Python FastAPI SQL", "Python FastAPI SQL")
    assert result["match_score"] == 100
    assert result["missing_keywords"] == []


def test_unrelated_text_scores_0():
    result = analyze("Pastry chef baking bread", "Python FastAPI SQL")
    assert result["match_score"] == 0
    assert result["matched_keywords"] == []


def test_plurals_match_without_mangling_other_words():
    result = analyze("Built an API on Kubernetes", "REST APIs, Kubernetes, AWS")
    assert result["matched_keywords"] == ["api", "kubernetes"]
    assert result["missing_keywords"] == ["rest", "aws"]


def test_keywords_ranked_by_weight_and_capped_at_15():
    job = " ".join(f"tool{chr(97 + i)}" for i in range(20)) + " docker docker"
    result = analyze("nothing", job)
    assert len(result["missing_keywords"]) == 15
    assert result["missing_keywords"][0] == "docker"


def test_job_description_without_meaningful_words():
    with pytest.raises(EmptyTextError):
        analyze("Python", "the and of 123")
