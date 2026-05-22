from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.scan_result import ScanResult, ScanStatus
from app.models.document import Document
from app.models.user import User
from app.schemas.schemas import DashboardStats

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    results = db.query(ScanResult).filter(
        ScanResult.owner_id == current_user.id,
        ScanResult.status == ScanStatus.completed
    ).all()

    total = len(results)
    avg_sim = round(sum(r.overall_similarity for r in results) / total * 100, 2) if total else 0.0
    high_count = sum(1 for r in results if (r.overall_similarity or 0) >= 0.70)
    ai_avg = round(sum(r.ai_generated_pct or 0 for r in results) / total, 1) if total else 0.0

    recent = db.query(ScanResult, Document).join(Document).filter(
        ScanResult.owner_id == current_user.id,
        ScanResult.status == ScanStatus.completed
    ).order_by(ScanResult.scanned_at.desc()).limit(5).all()

    recent_list = [
        {
            "name": doc.original_name,
            "similarity": round((r.overall_similarity or 0) * 100, 2),
            "label": r.similarity_label,
            "date": r.scanned_at.strftime("%b %d, %Y"),
        }
        for r, doc in recent
    ]

    # 7-day trend
    trend = []
    for i in range(6, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_results = [r for r in results if r.scanned_at and r.scanned_at.date() == day.date()]
        avg = round(sum(r.overall_similarity or 0 for r in day_results) / len(day_results) * 100, 1) if day_results else 0.0
        trend.append({"date": day.strftime("%b %d"), "avg_similarity": avg})

    distribution = {
        "high": sum(1 for r in results if (r.overall_similarity or 0) >= 0.70),
        "medium": sum(1 for r in results if 0.30 <= (r.overall_similarity or 0) < 0.70),
        "low": sum(1 for r in results if 0.10 <= (r.overall_similarity or 0) < 0.30),
        "unique": sum(1 for r in results if (r.overall_similarity or 0) < 0.10),
    }

    return DashboardStats(
        total_scans=total,
        average_similarity=avg_sim,
        high_similarity_count=high_count,
        documents_compared=total,
        ai_content_pct=ai_avg,
        unique_content_pct=round(100 - ai_avg, 1),
        recent_scans=recent_list,
        top_sources=[],
        similarity_distribution=distribution,
        trend_data=trend,
    )
