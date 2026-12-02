import os
from functools import lru_cache
from typing import List, Optional
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Application
    APP_NAME: str = "TRUSTPIXEL"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # API
    API_V1_PREFIX: str = "/api/v1"
    API_TITLE: str = "TRUSTPIXEL API"
    API_DESCRIPTION: str = "Multimodal Digital Forensics & Media Authenticity Intelligence"

    # Security
    SECRET_KEY: str = Field(..., description="Secret key for JWT tokens")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    ALLOWED_ORIGINS: List[str] = Field(
        default=["http://localhost:5173", "http://localhost:3000"],
        description="Allowed CORS origins",
    )

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_origins(cls, v: str | List[str]) -> List[str]:
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",")]
        return v

    # Supabase
    SUPABASE_URL: str = Field(..., description="Supabase project URL")
    SUPABASE_SERVICE_ROLE_KEY: str = Field(..., description="Supabase service role key")
    SUPABASE_JWT_SECRET: str = Field(..., description="Supabase JWT secret")
    SUPABASE_ANON_KEY: str = Field(..., description="Supabase anon key")

    # Database
    DATABASE_URL: str = Field(..., description="PostgreSQL database URL")

    # Redis
    REDIS_URL: str = Field(default="redis://localhost:6379/0", description="Redis URL")

    # Celery
    CELERY_BROKER_URL: str = Field(default="redis://localhost:6379/0")
    CELERY_RESULT_BACKEND: str = Field(default="redis://localhost:6379/0")
    CELERY_TASK_SERIALIZER: str = "json"
    CELERY_RESULT_SERIALIZER: str = "json"
    CELERY_ACCEPT_CONTENT: List[str] = ["json"]
    CELERY_TIMEZONE: str = "UTC"
    CELERY_TASK_TRACK_STARTED: bool = True
    CELERY_TASK_TIME_LIMIT: int = 3600
    CELERY_WORKER_PREFETCH_MULTIPLIER: int = 1
    CELERY_WORKER_MAX_TASKS_PER_CHILD: int = 100

    # Upload Limits
    MAX_UPLOAD_SIZE_MB: int = 500
    MAX_VIDEO_DURATION_SECONDS: int = 3600
    MAX_IMAGE_DIMENSION: int = 8192

    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    # AI Services
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-1.5-pro"
    HF_TOKEN: Optional[str] = None
    HF_HOME: str = os.path.expanduser("~/.cache/huggingface")

    # Model Paths
    IMAGE_DETECTOR_MODEL: str = "smaug-ai-image-detector"
    AUDIO_DETECTOR_MODEL: str = "tamarillo-voice-deepfake-guard"
    VIDEO_TEMPORAL_MODEL: Optional[str] = None

    # Storage
    STORAGE_BUCKET_EVIDENCE: str = "trustpixel-evidence"
    STORAGE_BUCKET_TEMP: str = "trustpixel-temp"
    STORAGE_BUCKET_REPORTS: str = "trustpixel-reports"

    # C2PA
    C2PA_TOOL_PATH: str = "c2patool"
    C2PA_TRUST_ANCHORS_PATH: str = "./trust-anchors"

    # Monitoring
    SENTRY_DSN: Optional[str] = None
    LOG_LEVEL: str = "INFO"

    # Feature Flags
    ENABLE_C2PA: bool = True
    ENABLE_GEMINI_REPORTS: bool = True
    ENABLE_REALTIME_UPDATES: bool = True
    ENABLE_AUDIO_TRANSCRIPTION: bool = True
    ENABLE_VIDEO_TEMPORAL_ANALYSIS: bool = False

    # Worker
    WORKER_CONCURRENCY: int = 2
    WORKER_MAX_MEMORY_MB: int = 4096

    @property
    def max_upload_size_bytes(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()