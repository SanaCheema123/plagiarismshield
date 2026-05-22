from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.scan_result import ScanResult
from app.models.user import User

router = APIRouter()

@router.get("/{result_id}/download")
def download_report(result_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = db.query(ScanResult).filter(
        ScanResult.id == result_id, ScanResult.owner_id == current_user.id
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Report not found")
    if not result.report_path:
        raise HTTPException(status_code=404, detail="Report file not yet generated")
    return FileResponse(result.report_path, media_type="application/pdf", filename="plagiarism_report.pdf")
