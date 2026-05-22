import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, BackgroundTasks, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.document import Document
from app.models.scan_result import ScanResult, ScanStatus
from app.models.user import User
from app.schemas.schemas import ScanStatusOut
from app.services.scanner import run_full_scan

router = APIRouter()

ALLOWED_TYPES = {"pdf", "docx", "doc", "txt", "rtf"}
PROGRESS_MAP = {
    ScanStatus.pending: (0, "Queued"),
    ScanStatus.extracting: (20, "Extracting text"),
    ScanStatus.preprocessing: (40, "Preprocessing text"),
    ScanStatus.vectorizing: (55, "Vectorizing"),
    ScanStatus.comparing: (70, "Comparing with sources"),
    ScanStatus.detecting: (85, "AI content detection"),
    ScanStatus.completed: (100, "Completed"),
    ScanStatus.failed: (0, "Failed"),
}


@router.post("/upload")
async def upload_and_scan(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    check_internet: bool = Form(True),
    check_academic: bool = Form(True),
    check_library: bool = Form(False),
    check_ai: bool = Form(True),
    high_threshold: float = Form(0.70),
    medium_threshold: float = Form(0.30),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate file type
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type '{ext}' not supported")

    # Validate file size
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds max size limit")

    # Save file to disk
    filename = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)
    with open(file_path, "wb") as f:
        f.write(content)

    # Create Document record
    doc = Document(
        filename=filename,
        original_name=file.filename,
        file_type=ext,
        file_size=len(content),
        file_path=file_path,
        owner_id=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Create ScanResult record
    result = ScanResult(document_id=doc.id, owner_id=current_user.id)
    db.add(result)
    db.commit()
    db.refresh(result)

    # Run pipeline in background
    background_tasks.add_task(
        run_full_scan,
        db=db,
        result_id=result.id,
        file_path=file_path,
        file_type=ext,
        settings_override={
            "check_internet": check_internet,
            "check_academic": check_academic,
            "check_ai": check_ai,
            "high_threshold": high_threshold,
            "medium_threshold": medium_threshold,
        },
    )

    return {"scan_id": result.id, "document_id": doc.id, "status": "pending"}


@router.get("/{scan_id}/status", response_model=ScanStatusOut)
def get_scan_status(scan_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = db.query(ScanResult).filter(
        ScanResult.id == scan_id, ScanResult.owner_id == current_user.id
    ).first()
    if not result:
        raise HTTPException(status_code=404, detail="Scan not found")

    progress, step = PROGRESS_MAP.get(result.status, (0, "Unknown"))
    return ScanStatusOut(id=result.id, status=result.status, progress_pct=progress, current_step=step)
