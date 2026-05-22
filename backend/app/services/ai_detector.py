"""
Pipeline Stage 7: AI writing detection.
Uses perplexity + burstiness heuristic as a lightweight detector.
Optional: fine-tuned transformer classifier.
"""
import math
import re
from typing import List, Dict, Any

# Lightweight heuristic approach (no GPU required)
# High perplexity variation = human; low + uniform = AI


def detect_ai_content(text: str, sentences: List[str]) -> Dict[str, Any]:
    """
    Analyse text for AI-generated content.
    Returns overall score and per-sentence labels.
    """
    sentence_results = [_analyse_sentence(s) for s in sentences if s.strip()]

    if not sentence_results:
        return {"ai_pct": 0.0, "human_pct": 100.0, "sentences": []}

    ai_count = sum(1 for r in sentence_results if r["label"] == "ai")
    ai_pct = round((ai_count / len(sentence_results)) * 100, 1)

    return {
        "ai_pct": ai_pct,
        "human_pct": round(100 - ai_pct, 1),
        "sentences": sentence_results,
    }


def _analyse_sentence(sentence: str) -> Dict[str, Any]:
    """
    Heuristic AI detection per sentence.
    Real deployment: replace with a fine-tuned RoBERTa classifier.
    """
    score = _compute_ai_score(sentence)
    if score >= 0.75:
        label = "ai"
    elif score >= 0.45:
        label = "mixed"
    else:
        label = "human"
    return {"text": sentence, "ai_probability": round(score, 2), "label": label}


def _compute_ai_score(text: str) -> float:
    """
    Heuristic signals that correlate with AI-generated text:
    - Uniform sentence length (low burstiness)
    - High frequency of transition phrases
    - Low punctuation variety
    - Overly formal / cliché phrase patterns
    """
    score = 0.0
    words = text.split()
    if not words:
        return 0.0

    # Signal 1: sentence is very long and smooth
    if len(words) > 30:
        score += 0.2

    # Signal 2: AI cliché phrases
    ai_phrases = [
        "it is important to note", "in conclusion", "furthermore",
        "it is worth mentioning", "transformative", "paradigm shift",
        "seamlessly", "leverage", "delve into", "it is crucial",
        "in today's rapidly", "revolutionize", "empower", "streamline",
    ]
    lower = text.lower()
    for phrase in ai_phrases:
        if phrase in lower:
            score += 0.15

    # Signal 3: low punctuation variety (AI rarely uses em-dashes, semicolons)
    special_punct = len(re.findall(r"[;:\-–—]", text))
    if special_punct == 0 and len(words) > 15:
        score += 0.1

    # Signal 4: very uniform word length distribution
    if len(words) >= 8:
        lengths = [len(w) for w in words]
        mean_len = sum(lengths) / len(lengths)
        variance = sum((l - mean_len) ** 2 for l in lengths) / len(lengths)
        if variance < 3.5:
            score += 0.15

    return min(score, 1.0)
