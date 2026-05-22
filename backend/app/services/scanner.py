"""
Main scan orchestrator — runs all pipeline stages sequentially.
Called from the /scan/upload endpoint.
"""
import os
from datetime import datetime
from typing import List, Dict, Any

from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.scan_result import ScanResult, ScanStatus
from app.services.extractor import extract_text, count_words
from app.services.preprocessor import preprocess, get_sentences
from app.services.similarity import get_tfidf_similarity, classify_similarity, get_sentence_similarities
from app.services.ai_detector import detect_ai_content
from app.core.config import settings

# Mock source database (replace with real Elasticsearch/DB queries)
MOCK_SOURCES = [
    {"url": "www.researchpaper.com", "text": "machine learning algorithms have become increasingly sophisticated and capable of performing complex tasks in many industries"},
    {"url": "www.academicjournal.org", "text": "deep learning enables computers to process natural language recognize images and make predictions with remarkable accuracy"},
    {"url": "www.wikipedia.org", "text": "artificial intelligence has transformed multiple sectors over the past decade with advances in neural networks"},
    {"url": "www.coursehero.com", "text": "integration of AI into healthcare has demonstrated significant potential for improving diagnostic accuracy"},
    {"url": "www.scribd.com", "text": "machine learning models trained on large datasets show generalizable performance across different domains"},
]


def run_full_scan(
    db: Session,
    result_id: int,
    file_path: str,
    file_type: str,
    settings_override: dict = None,
) -> None:
    """
    Full 8-stage plagiarism scan pipeline.
    Updates the ScanResult row as it progresses.
    """
    result = db.query(ScanResult).filter(ScanResult.id == result_id).first()
    if not result:
        return

    try:
        # ── Stage 1-2: Extract text ──────────────────────────
        _update_status(db, result, ScanStatus.extracting)
        raw_text = extract_text(file_path, file_type)
        word_count = count_words(raw_text)

        # Update document word count
        doc = db.query(Document).filter(Document.id == result.document_id).first()
        if doc:
            doc.word_count = word_count
            doc.extracted_text = raw_text[:10000]  # store first 10k chars
            db.commit()

        # ── Stage 3: Preprocess ──────────────────────────────
        _update_status(db, result, ScanStatus.preprocessing)
        preprocessed = preprocess(raw_text)
        sentences = get_sentences(raw_text)

        # ── Stage 4-5: Vectorize & compare ──────────────────
        _update_status(db, result, ScanStatus.vectorizing)
        matched_sources = _check_sources(preprocessed, sentences)

        # ── Stage 5-6: Compute overall similarity ───────────
        _update_status(db, result, ScanStatus.comparing)
        overall_sim = _compute_overall_similarity(matched_sources, word_count)
        label = classify_similarity(
            overall_sim,
            high=settings.HIGH_SIMILARITY_THRESHOLD,
            medium=settings.MEDIUM_SIMILARITY_THRESHOLD,
        )

        # ── Stage 7: AI detection ────────────────────────────
        _update_status(db, result, ScanStatus.detecting)
        ai_result = detect_ai_content(raw_text, sentences[:50])  # first 50 sentences

        # ── Stage 8: Build final result ──────────────────────
        highlighted = _build_highlights(sentences, matched_sources)
        stats = {
            "total_words": word_count,
            "matched_words": int(word_count * overall_sim),
            "unique_words": int(word_count * (1 - overall_sim)),
            "sources_found": len(matched_sources),
            "sentences_analysed": len(sentences),
        }

        result.status = ScanStatus.completed
        result.overall_similarity = round(overall_sim, 4)
        result.similarity_label = label
        result.ai_generated_pct = ai_result["ai_pct"]
        result.human_written_pct = ai_result["human_pct"]
        result.matched_sources = matched_sources
        result.highlighted_segments = highlighted
        result.sentence_analysis = ai_result["sentences"][:30]
        result.statistics = stats
        result.completed_at = datetime.utcnow()
        db.commit()

    except Exception as e:
        result.status = ScanStatus.failed
        result.error_message = str(e)
        db.commit()
        raise


def _update_status(db: Session, result: ScanResult, status: ScanStatus) -> None:
    result.status = status
    db.commit()


def _check_sources(preprocessed: str, sentences: List[str]) -> List[Dict[str, Any]]:
    sources = []
    for src in MOCK_SOURCES:
        src_preprocessed = preprocess(src["text"])
        sim = get_tfidf_similarity(preprocessed, src_preprocessed)
        if sim > 0.05:
            match_type = "exact" if sim > 0.7 else "paraphrase" if sim > 0.4 else "semantic"
            sources.append({
                "url": src["url"],
                "similarity": round(sim * 100, 2),
                "word_count": int(len(preprocessed.split()) * sim),
                "match_type": match_type,
            })
    sources.sort(key=lambda x: x["similarity"], reverse=True)
    return sources


def _compute_overall_similarity(sources: List[Dict], word_count: int) -> float:
    if not sources:
        return 0.0
    top_sim = sources[0]["similarity"] / 100
    # Blend top source with weighted average of all
    all_sims = [s["similarity"] / 100 for s in sources]
    avg = sum(all_sims) / len(all_sims)
    return min(round(top_sim * 0.6 + avg * 0.4, 4), 1.0)


def _build_highlights(sentences: List[str], sources: List[Dict]) -> List[Dict]:
    if not sources or not sentences:
        return []
    highlights = []
    colors = ["red", "amber", "blue"]
    for i, sent in enumerate(sentences[:10]):
        if i < len(sources):
            highlights.append({
                "text": sent,
                "source": sources[min(i, len(sources) - 1)]["url"],
                "color": colors[i % 3],
            })
    return highlights
