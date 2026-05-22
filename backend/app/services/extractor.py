"""
Pipeline Stage 1-2: Document ingestion & text extraction.
Handles PDF (text + scanned), DOCX, TXT, RTF.
"""
import os
import re
from pathlib import Path
from typing import Optional

import pdfplumber
import pytesseract
from PIL import Image
from docx import Document


def extract_text(file_path: str, file_type: str) -> str:
    """
    Main entry point. Dispatches to the correct extractor.
    Returns clean raw text.
    """
    file_type = file_type.lower().lstrip(".")

    extractors = {
        "pdf":  _extract_pdf,
        "docx": _extract_docx,
        "doc":  _extract_docx,
        "txt":  _extract_txt,
        "rtf":  _extract_txt,
    }

    extractor = extractors.get(file_type)
    if not extractor:
        raise ValueError(f"Unsupported file type: {file_type}")

    raw = extractor(file_path)
    return _clean_text(raw)


def _extract_pdf(path: str) -> str:
    """Extract from PDF. Falls back to OCR if no text layer found."""
    text_parts = []
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text and len(page_text.strip()) > 20:
                text_parts.append(page_text)
            else:
                # Scanned page — use OCR
                img = page.to_image(resolution=300).original
                ocr_text = pytesseract.image_to_string(img, lang="eng")
                text_parts.append(ocr_text)
    return "\n".join(text_parts)


def _extract_docx(path: str) -> str:
    """Extract paragraphs and table cells from DOCX."""
    doc = Document(path)
    parts = []
    for para in doc.paragraphs:
        if para.text.strip():
            parts.append(para.text)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    parts.append(cell.text)
    return "\n".join(parts)


def _extract_txt(path: str) -> str:
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()


def _clean_text(text: str) -> str:
    """Remove headers/footers patterns, excessive whitespace, page numbers."""
    # Remove page numbers (e.g., "- 3 -", "Page 3 of 10")
    text = re.sub(r"[-–]\s*\d+\s*[-–]", "", text)
    text = re.sub(r"[Pp]age\s+\d+\s+of\s+\d+", "", text)
    # Collapse multiple newlines
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Collapse multiple spaces
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()


def count_words(text: str) -> int:
    return len(text.split())
