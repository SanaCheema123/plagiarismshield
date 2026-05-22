"""compare.py"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.document import Document
from app.models.user import User
from app.services.preprocessor import preprocess
from app.services.similarity import get_tfidf_similarity, classify_similarity
from app.schemas.schemas import CompareRequest, CompareResult

router = APIRouter()

@router.post("/", response_model=CompareResult)
def compare_documents(req: CompareRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    doc_a = db.query(Document).filter(Document.id == req.doc_a_id, Document.owner_id == current_user.id).first()
    doc_b = db.query(Document).filter(Document.id == req.doc_b_id, Document.owner_id == current_user.id).first()
    if not doc_a or not doc_b:
        raise HTTPException(status_code=404, detail="One or both documents not found")
    if not doc_a.extracted_text or not doc_b.extracted_text:
        raise HTTPException(status_code=400, detail="Documents must be scanned before comparison")

    text_a = preprocess(doc_a.extracted_text)
    text_b = preprocess(doc_b.extracted_text)
    sim = get_tfidf_similarity(text_a, text_b)
    label = classify_similarity(sim)
    return CompareResult(similarity=round(sim * 100, 2), label=label, matching_segments=[])
