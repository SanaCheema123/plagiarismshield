from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models.scan_result import ScanStatus


# ─── Auth ────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_pro: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str


# ─── Document ────────────────────────────────────────────
class DocumentOut(BaseModel):
    id: int
    original_name: str
    file_type: str
    file_size: int
    word_count: int
    uploaded_at: datetime
    class Config:
        from_attributes = True


# ─── Scan ────────────────────────────────────────────────
class ScanCreate(BaseModel):
    check_internet: bool = True
    check_academic: bool = True
    check_library: bool = False
    check_ai: bool = True
    high_threshold: float = 0.70
    medium_threshold: float = 0.30

class MatchedSource(BaseModel):
    url: str
    similarity: float
    word_count: int
    match_type: str   # exact | paraphrase | semantic | partial

class HighlightSegment(BaseModel):
    text: str
    source: str
    color: str        # red | amber | blue

class SentenceAnalysis(BaseModel):
    text: str
    ai_probability: float
    label: str        # human | ai | mixed

class ScanResultOut(BaseModel):
    id: int
    status: ScanStatus
    overall_similarity: float
    similarity_label: Optional[str]
    ai_generated_pct: float
    human_written_pct: float
    matched_sources: List[Dict[str, Any]]
    highlighted_segments: List[Dict[str, Any]]
    sentence_analysis: List[Dict[str, Any]]
    statistics: Dict[str, Any]
    scanned_at: datetime
    completed_at: Optional[datetime]
    document: Optional[DocumentOut]
    class Config:
        from_attributes = True

class ScanStatusOut(BaseModel):
    id: int
    status: ScanStatus
    progress_pct: int
    current_step: str


# ─── Compare ─────────────────────────────────────────────
class CompareRequest(BaseModel):
    doc_a_id: int
    doc_b_id: int

class CompareResult(BaseModel):
    similarity: float
    label: str
    matching_segments: List[Dict[str, Any]]


# ─── Dashboard ───────────────────────────────────────────
class DashboardStats(BaseModel):
    total_scans: int
    average_similarity: float
    high_similarity_count: int
    documents_compared: int
    ai_content_pct: float
    unique_content_pct: float
    recent_scans: List[Dict[str, Any]]
    top_sources: List[Dict[str, Any]]
    similarity_distribution: Dict[str, Any]
    trend_data: List[Dict[str, Any]]
