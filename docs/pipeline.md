# Pipeline Architecture

## Overview

```
┌─────────────┐    ┌──────────────┐    ┌────────────────┐    ┌─────────────────┐
│   Upload    │───▶│  Text        │───▶│  Preprocessing │───▶│  Vectorization  │
│  (Stage 1)  │    │  Extraction  │    │   (Stage 3)    │    │   (Stage 4)     │
│             │    │  (Stage 2)   │    │                │    │                 │
└─────────────┘    └──────────────┘    └────────────────┘    └─────────────────┘
                                                                       │
┌─────────────┐    ┌──────────────┐    ┌────────────────┐             │
│   Report    │◀───│  AI Content  │◀───│  Plagiarism    │◀────────────┘
│  (Stage 8)  │    │  Detection   │    │  Detection     │
│             │    │  (Stage 7)   │    │  (Stage 5-6)   │
└─────────────┘    └──────────────┘    └────────────────┘
```

---

## Stage 1: Document Ingestion

**Input:** File upload (PDF, DOCX, TXT, RTF)

**Steps:**
- Validate file type and size (max 50MB)
- Generate unique filename UUID
- Store to local disk / S3-compatible storage
- Create `Document` record in PostgreSQL

**Key files:**
- `backend/app/api/routes/scan.py` — upload endpoint
- `backend/app/models/document.py` — ORM model

---

## Stage 2: Text Extraction

**Input:** Raw file from storage

**Steps:**
- PDF: use `pdfplumber` for text layer; fallback to `pytesseract` OCR for scanned pages
- DOCX: use `python-docx` — extract paragraphs and table cells
- TXT/RTF: plain read with UTF-8 fallback
- Clean: remove page numbers, collapse whitespace, strip decorative elements

**Key files:**
- `backend/app/services/extractor.py`

---

## Stage 3: Text Preprocessing

**Input:** Raw extracted text

**Steps:**
1. Lowercase all text
2. Remove special characters, numbers, punctuation
3. Tokenize into word list
4. Remove English stopwords (NLTK corpus)
5. Lemmatize using spaCy `en_core_web_sm` model

**Output:** Clean token string for vectorization

**Key files:**
- `backend/app/services/preprocessor.py`

---

## Stage 4: Feature Representation

**Input:** Preprocessed text

**Two approaches used in parallel:**

| Method | Library | Use case |
|--------|---------|----------|
| TF-IDF | scikit-learn | Lexical / exact similarity |
| BERT Sentence Embeddings | sentence-transformers | Semantic / paraphrase detection |

**Key files:**
- `backend/app/services/similarity.py`

---

## Stage 5: Similarity Calculation

**Input:** TF-IDF vectors or BERT embeddings

**Metrics:**
- **Cosine similarity** — angle between document vectors (0–1)
- **Sentence-level cosine** — per-sentence matching for highlights
- **Jaccard index** — for short text / partial match fallback

**Thresholds (configurable):**
- High: ≥ 0.70
- Medium: 0.30–0.69
- Low: 0.10–0.29
- Unique: < 0.10

---

## Stage 6: Source Database Matching

**Input:** Document vector

**Databases checked (configured per scan):**
1. Internet index (mock → replace with Elasticsearch + web crawl)
2. Academic journals (CrossRef API integration point)
3. Internal document library (own PostgreSQL corpus)

**Output:** Ranked list of matching URLs with similarity percentages

---

## Stage 7: AI Content Detection

**Input:** Raw sentences from document

**Heuristic signals:**
- Sentence length uniformity (low burstiness → AI)
- AI cliché phrase frequency
- Punctuation variety (em-dashes, semicolons → human)
- Word length variance

**Production upgrade path:**
- Replace `ai_detector.py` with fine-tuned RoBERTa classifier
- Models: `roberta-base-openai-detector` or custom-trained on GPT/human corpus

**Output:** Per-sentence { label: human|ai|mixed, ai_probability: 0–1 }

---

## Stage 8: Report Generation

**Input:** All stage outputs

**Output:**
- Overall similarity score + label
- Highlighted document with colour-coded segments
- Ranked source list
- AI detection summary
- Downloadable PDF (ReportLab) and JSON
- Interactive React dashboard

---

## Data flow diagram (DB perspective)

```
users
  └── documents (1:many)
        └── scan_results (1:many)
              ├── matched_sources   (JSON array)
              ├── highlighted_segs  (JSON array)
              ├── sentence_analysis (JSON array)
              └── statistics        (JSON object)
```
