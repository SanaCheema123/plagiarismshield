"""
Seed script — creates a demo admin user and sample data.
Run: python scripts/seed_db.py
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

os.environ.setdefault('DATABASE_URL', 'sqlite:///./plagiarismshield.db')

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.security import hash_password
from app.models.user import User
from app.models.document import Document
from app.models.scan_result import ScanResult, ScanStatus
from datetime import datetime, timedelta
import random

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'backend', 'plagiarismshield.db')
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def create_tables():
    from app.core.database import Base
    from app.models import user, document, scan_result  # noqa
    Base.metadata.create_all(bind=engine)


def seed():
    create_tables()
    db = SessionLocal()

    existing = db.query(User).filter(User.email == 'admin@plagiarismshield.com').first()
    if not existing:
        user = User(
            email='admin@plagiarismshield.com',
            full_name='Admin User',
            hashed_password=hash_password('admin123'),
            is_active=True,
            is_pro=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print("Created user: admin@plagiarismshield.com / admin123")

        sample_docs = [
            ('AI in Education.docx', 'docx', 1200000, 23.45, 'Low'),
            ('Research Paper.pdf', 'pdf', 3800000, 78.90, 'High'),
            ('Project Report.docx', 'docx', 900000, 45.23, 'Medium'),
            ('Thesis Chapter 1.docx', 'docx', 2100000, 12.14, 'Unique'),
            ('Marketing Strategy.pdf', 'pdf', 1700000, 67.81, 'Medium'),
        ]

        for i, (name, ftype, size, sim, label) in enumerate(sample_docs):
            doc = Document(
                filename=f'sample_{i}.{ftype}',
                original_name=name,
                file_type=ftype,
                file_size=size,
                file_path=f'./uploads/sample_{i}.{ftype}',
                word_count=random.randint(1500, 5000),
                owner_id=user.id,
                uploaded_at=datetime.utcnow() - timedelta(days=i),
            )
            db.add(doc)
            db.commit()
            db.refresh(doc)

            result = ScanResult(
                document_id=doc.id,
                owner_id=user.id,
                status=ScanStatus.completed,
                overall_similarity=sim / 100,
                similarity_label=label,
                ai_generated_pct=random.uniform(10, 45),
                human_written_pct=0,
                matched_sources=[{'url': 'www.researchpaper.com', 'similarity': sim, 'word_count': 300, 'match_type': 'exact'}],
                highlighted_segments=[],
                sentence_analysis=[],
                statistics={
                    'total_words': doc.word_count,
                    'matched_words': int(doc.word_count * sim / 100),
                    'unique_words': int(doc.word_count * (1 - sim / 100)),
                    'sources_found': random.randint(2, 8)
                },
                scanned_at=datetime.utcnow() - timedelta(days=i),
                completed_at=datetime.utcnow() - timedelta(days=i),
            )
            result.human_written_pct = round(100 - result.ai_generated_pct, 1)
            db.add(result)
            db.commit()

        print(f"Created {len(sample_docs)} sample documents and scan results")
    else:
        print("Admin user already exists — skipping seed")

    db.close()
    print("\nSeed complete!")
    print("Login: admin@plagiarismshield.com / admin123")


if __name__ == '__main__':
    seed()