# PlagiarismShield — Document Similarity & Plagiarism Checker
<img width="1369" height="624" alt="WhatsApp Image 2026-05-22 at 12 39 57 AM" src="https://github.com/user-attachments/assets/40200e65-4151-4a6d-b9ad-1e3b719fdc77" />


A full-stack application that detects copied, paraphrased, or similar content across documents using NLP pipelines, TF-IDF + BERT embeddings, cosine similarity, and AI writing detection.

---

## Tech Stack

| Layer       | Technology                                      |
|-------------|------------------------------------------------|
| Backend     | Python 3.11, FastAPI, Uvicorn                  |
| NLP         | spaCy, NLTK, scikit-learn, sentence-transformers|
| AI Detect   | Hugging Face Transformers                      |
| Storage     | PostgreSQL, Redis (cache), local file storage  |
| Frontend    | React 18, Vite, Tailwind CSS, Recharts         |
| Auth        | JWT (python-jose)                              |
| PDF/DOCX    | pdfplumber, python-docx, pytesseract           |
| Deploy      | Docker, Docker Compose, Nginx                  |

---

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+

### 1. Clone & setup environment
```bash
git clone https://github.com/yourname/plagiarismshield.git
cd plagiarismshield
cp .env.example .env          # fill in your values
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
alembic upgrade head           # run DB migrations
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                    # runs on http://localhost:5173
```

### 4. Docker (all-in-one)
```bash
docker-compose up --build
# App: http://localhost:3000
# API: http://localhost:8000
# Docs: http://localhost:8000/docs
```

---

## Project Structure

```
plagiarismshield/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── api/routes/       # All API endpoints
│   │   ├── core/             # Config, security, database
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic (pipeline stages)
│   │   └── utils/            # Helpers
│   ├── tests/                # Pytest test suite
│   ├── alembic/              # DB migrations
│   └── requirements.txt
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/       # UI components by feature
│   │   ├── pages/            # Route-level page components
│   │   ├── services/         # API client calls
│   │   ├── store/            # Zustand state management
│   │   └── styles/           # Global CSS + Tailwind config
│   └── package.json
├── docs/                     # Architecture & API docs
├── scripts/                  # DB seed, deployment scripts
├── docker-compose.yml
└── .env.example
```

---

## API Endpoints

| Method | Endpoint                     | Description                   |
|--------|------------------------------|-------------------------------|
| POST   | /api/v1/scan/upload          | Upload and scan document      |
| GET    | /api/v1/scan/{id}/status     | Polling scan progress         |
| GET    | /api/v1/results/{id}         | Get full scan result          |
| POST   | /api/v1/compare              | Compare two documents         |
| POST   | /api/v1/ai-detect            | AI writing detection          |
| GET    | /api/v1/documents            | List all documents            |
| GET    | /api/v1/reports/{id}         | Download report               |
| GET    | /api/v1/dashboard/stats      | Dashboard statistics          |

---

## Pipeline Overview

```
Upload → Extract Text → Preprocess → Vectorize → Similarity → DB Match → AI Detect → Report
```

See `docs/pipeline.md` for detailed architecture.
