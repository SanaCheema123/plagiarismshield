"""
Pipeline Stages 4-5: Feature representation & similarity calculation.
TF-IDF vectorization + cosine similarity.
Optional: BERT sentence embeddings for semantic similarity.
"""
import numpy as np
from typing import List, Tuple, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Lazy import to avoid slow startup if transformers not needed
_sentence_model = None


def get_tfidf_similarity(text_a: str, text_b: str) -> float:
    """
    Compute cosine similarity between two preprocessed texts
    using TF-IDF vectors. Returns value 0.0 – 1.0.
    """
    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform([text_a, text_b])
        score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return float(round(score, 4))
    except ValueError:
        return 0.0


def get_semantic_similarity(text_a: str, text_b: str) -> float:
    """
    Compute semantic similarity using sentence-transformers (BERT).
    Returns value 0.0 – 1.0.
    Falls back to TF-IDF if model unavailable.
    """
    global _sentence_model
    try:
        if _sentence_model is None:
            from sentence_transformers import SentenceTransformer
            _sentence_model = SentenceTransformer("all-MiniLM-L6-v2")
        emb_a = _sentence_model.encode([text_a])
        emb_b = _sentence_model.encode([text_b])
        score = cosine_similarity(emb_a, emb_b)[0][0]
        return float(round(score, 4))
    except Exception:
        return get_tfidf_similarity(text_a, text_b)


def get_sentence_similarities(
    sentences_a: List[str],
    sentences_b: List[str],
) -> List[Tuple[str, str, float]]:
    """
    Compare each sentence in A against all sentences in B.
    Returns list of (sentence_a, best_match_in_b, similarity_score).
    """
    if not sentences_a or not sentences_b:
        return []

    vectorizer = TfidfVectorizer()
    all_sents = sentences_a + sentences_b
    try:
        matrix = vectorizer.fit_transform(all_sents)
    except ValueError:
        return []

    mat_a = matrix[: len(sentences_a)]
    mat_b = matrix[len(sentences_a):]
    sim_matrix = cosine_similarity(mat_a, mat_b)

    results = []
    for i, sent_a in enumerate(sentences_a):
        best_idx = int(np.argmax(sim_matrix[i]))
        best_score = float(sim_matrix[i][best_idx])
        results.append((sent_a, sentences_b[best_idx], round(best_score, 4)))
    return results


def classify_similarity(score: float, high: float = 0.70, medium: float = 0.30) -> str:
    """Return label based on similarity score."""
    if score >= high:
        return "High"
    elif score >= medium:
        return "Medium"
    elif score >= 0.10:
        return "Low"
    return "Unique"
