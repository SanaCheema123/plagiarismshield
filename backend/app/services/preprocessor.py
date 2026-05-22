"""
Pipeline Stage 3: Text preprocessing.
Lowercasing, stopword removal, tokenization, lemmatization.
"""
import re
import nltk
import spacy
from typing import List

# Download NLTK resources on first use
nltk.download("stopwords", quiet=True)
nltk.download("punkt", quiet=True)

from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize

# Load spaCy model (en_core_web_sm must be installed)
try:
    nlp = spacy.load("en_core_web_sm", disable=["ner", "parser"])
except OSError:
    nlp = None  # Graceful degradation if model not installed

STOPWORDS = set(stopwords.words("english"))


def preprocess(text: str) -> str:
    """
    Full preprocessing pipeline.
    Returns a cleaned, lemmatized, stopword-free string.
    """
    text = _lowercase(text)
    text = _remove_special_chars(text)
    tokens = _tokenize(text)
    tokens = _remove_stopwords(tokens)
    tokens = _lemmatize(tokens)
    return " ".join(tokens)


def get_sentences(text: str) -> List[str]:
    """Split text into sentences for sentence-level analysis."""
    return [s.strip() for s in sent_tokenize(text) if len(s.strip()) > 15]


def _lowercase(text: str) -> str:
    return text.lower()


def _remove_special_chars(text: str) -> str:
    # Keep only alphanumeric and spaces
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def _tokenize(text: str) -> List[str]:
    return text.split()


def _remove_stopwords(tokens: List[str]) -> List[str]:
    return [t for t in tokens if t not in STOPWORDS and len(t) > 2]


def _lemmatize(tokens: List[str]) -> List[str]:
    if nlp is None:
        return tokens  # fallback: no lemmatization
    doc = nlp(" ".join(tokens))
    return [token.lemma_ for token in doc if not token.is_space]
