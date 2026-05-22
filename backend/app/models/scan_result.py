from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.core.database import Base


class ScanStatus(str, enum.Enum):
    pending = "pending"
    extracting = "extracting"
    preprocessing = "preprocessing"
    vectorizing = "vectorizing"
    comparing = "comparing"
    detecting = "detecting"
    completed = "completed"
    failed = "failed"


class ScanResult(Base):
    __tablename__ = "scan_results"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"))
    owner_id = Column(Integer, ForeignKey("users.id"))

    status = Column(Enum(ScanStatus), default=ScanStatus.pending)
    overall_similarity = Column(Float, default=0.0)
    similarity_label = Column(String)         # High / Medium / Low / Unique
    ai_generated_pct = Column(Float, default=0.0)
    human_written_pct = Column(Float, default=0.0)

    matched_sources = Column(JSON, default=[])   # list of {url, similarity, type, word_count}
    highlighted_segments = Column(JSON, default=[])  # list of {text, start, end, source, color}
    sentence_analysis = Column(JSON, default=[])     # AI detect per-sentence
    statistics = Column(JSON, default={})

    report_path = Column(String)
    error_message = Column(Text)
    scanned_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime)

    document = relationship("Document", back_populates="scan_results")
    owner = relationship("User", back_populates="scan_results")
