from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.core.config import settings
from app.core.database import create_tables
from app.api.routes import scan, results, documents, compare, aidetect, reports, dashboard, auth


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and upload directory
    create_tables()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield
    # Shutdown: cleanup if needed


app = FastAPI(
    title=settings.APP_NAME,
    description="Document Similarity & Plagiarism Checker API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Register all routers
app.include_router(auth.router,      prefix="/api/v1/auth",      tags=["Auth"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])
app.include_router(scan.router,      prefix="/api/v1/scan",      tags=["Scan"])
app.include_router(results.router,   prefix="/api/v1/results",   tags=["Results"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["Documents"])
app.include_router(compare.router,   prefix="/api/v1/compare",   tags=["Compare"])
app.include_router(aidetect.router,  prefix="/api/v1/ai-detect", tags=["AI Detect"])
app.include_router(reports.router,   prefix="/api/v1/reports",   tags=["Reports"])


@app.get("/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}
