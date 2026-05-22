from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "PlagiarismShield"
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    DATABASE_URL: str = "sqlite:///./plagiarismshield.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_SIZE_MB: int = 50

    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Similarity thresholds
    HIGH_SIMILARITY_THRESHOLD: float = 0.70
    MEDIUM_SIMILARITY_THRESHOLD: float = 0.30

    class Config:
        env_file = ".env"


settings = Settings()
