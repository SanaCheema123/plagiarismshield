from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_name = Column(String, nullable=False)
    file_type = Column(String, nullable=False)   # pdf | docx | txt | rtf
    file_size = Column(Integer)                   # bytes
    file_path = Column(String, nullable=False)
    word_count = Column(Integer, default=0)
    extracted_text = Column(Text)
    owner_id = Column(Integer, ForeignKey("users.id"))
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="documents")
    scan_results = relationship("ScanResult", back_populates="document")
