from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class MediaUploadResponse(BaseModel):
    success: bool
    media_id: uuid.UUID
    investigation_id: uuid.UUID
    sha256: str
    media_type: str
    status: str
    message: str


class MediaResponse(BaseModel):
    id: uuid.UUID
    investigation_id: uuid.UUID
    media_type: str
    original_filename: Optional[str] = None
    mime_type: str
    file_size: int
    sha256: str
    storage_path: str
    width: Optional[int] = None
    height: Optional[int] = None
    duration_seconds: Optional[float] = None
    metadata: dict = {}
    created_at: datetime
    analysis_jobs: List["AnalysisJobSummary"] = []

    class Config:
        from_attributes = True


class MediaAssetResponse(MediaResponse):
    pass


class MediaPreviewResponse(BaseModel):
    media_id: uuid.UUID
    preview_url: str
    expires_at: datetime


class MediaHashResponse(BaseModel):
    media_id: uuid.UUID
    sha256: str
    algorithm: str = "SHA-256"


class AnalysisJobSummary(BaseModel):
    id: uuid.UUID
    status: str
    pipeline_version: str
    progress: int
    current_step: Optional[str] = None
    created_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Forward reference
from app.schemas.analysis import AnalysisJobSummary as AJSummary

MediaResponse.model_rebuild()