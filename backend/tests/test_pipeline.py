"""
Test suite for PlagiarismShield backend.
Run: pytest tests/ -v
"""
import pytest
from app.services.preprocessor import preprocess, get_sentences
from app.services.similarity import get_tfidf_similarity, classify_similarity
from app.services.ai_detector import detect_ai_content, _compute_ai_score
from app.services.extractor import count_words, _clean_text


# ─── Preprocessor tests ──────────────────────────────────
def test_preprocess_lowercases():
    result = preprocess("Hello World THIS IS TEXT")
    assert result == result.lower()

def test_preprocess_removes_stopwords():
    result = preprocess("the quick brown fox")
    assert "the" not in result.split()

def test_get_sentences_splits_correctly():
    text = "This is sentence one. This is sentence two. And sentence three."
    sents = get_sentences(text)
    assert len(sents) >= 2

def test_preprocess_empty():
    assert preprocess("") == ""


# ─── Similarity tests ────────────────────────────────────
def test_identical_texts_score_one():
    text = "machine learning algorithms process large datasets efficiently"
    score = get_tfidf_similarity(text, text)
    assert score == pytest.approx(1.0, abs=0.01)

def test_different_texts_low_score():
    a = "machine learning algorithms process data"
    b = "cooking recipes pasta sauce tomato"
    score = get_tfidf_similarity(a, b)
    assert score < 0.3

def test_similar_texts_medium_score():
    a = "deep learning neural networks image recognition"
    b = "neural network deep learning image classification"
    score = get_tfidf_similarity(a, b)
    assert score > 0.4

def test_classify_high():
    assert classify_similarity(0.85) == "High"

def test_classify_medium():
    assert classify_similarity(0.50) == "Medium"

def test_classify_low():
    assert classify_similarity(0.20) == "Low"

def test_classify_unique():
    assert classify_similarity(0.05) == "Unique"


# ─── AI detector tests ───────────────────────────────────
def test_ai_score_cliche_phrase():
    text = "It is important to note that this represents a transformative paradigm shift."
    score = _compute_ai_score(text)
    assert score > 0.3

def test_ai_score_normal_text():
    text = "We collected data from three hospitals over six months."
    score = _compute_ai_score(text)
    assert score < 0.4

def test_detect_returns_structure():
    text = "This is a test sentence. Another sentence here."
    sentences = get_sentences(text)
    result = detect_ai_content(text, sentences)
    assert "ai_pct" in result
    assert "human_pct" in result
    assert "sentences" in result
    assert result["ai_pct"] + result["human_pct"] == pytest.approx(100.0, abs=0.1)


# ─── Extractor utils tests ───────────────────────────────
def test_count_words():
    assert count_words("hello world foo bar") == 4

def test_clean_text_removes_page_numbers():
    text = "Some content\n- 3 -\nMore content"
    cleaned = _clean_text(text)
    assert "- 3 -" not in cleaned
