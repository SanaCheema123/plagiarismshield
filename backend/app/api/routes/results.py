"""results.py — GET scan results"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.scan_result import ScanResult
from app.models.user import User
from app.schemas.schemas import ScanResultOut

router = APIRouter()

@router.get("/{result_id}", response_model=ScanResultOut)
def get_result(result_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = db.query(ScanResult).filter(
        ScanResult.id == result_id, ScanResult.owner_id == current_user.id
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    return result

@router.get("/", response_model=list[ScanResultOut])
def list_results(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(ScanResult).filter(ScanResult.owner_id == current_user.id).order_by(
        ScanResult.scanned_at.desc()
    ).offset(skip).limit(limit).all()
