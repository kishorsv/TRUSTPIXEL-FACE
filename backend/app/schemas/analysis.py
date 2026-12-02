from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid


class AnalysisStartRequest(BaseModel):
    options: Optional[Dict[str, Any]] = None


class AnalysisStartResponse(BaseModel):
    job_id: uuid.UUID
    status: str
    message: str


class AnalysisStatusResponse(BaseModel):
    job_id: uuid.UUID
    status: str
    progress: int
    current_step: Optional[str] = None
    pipeline_version: str
    error_code: Optional[str] = None
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    # Detailed progress
    validation: str = "pending"
    metadata: str = "pending"
    media_analysis: str = "pending"
    evidence_fusion: str = "pending"
    report: str = "pending"

    class Config:
        from_attributes = True


class DetectorResultResponse(BaseModel):
    id: uuid.UUID
    job_id: uuid.UUID
    detector_name: str
    model_version: str
    label: Optional[str] = None
    confidence: Optional[float] = None
    raw_output: Dict[str, Any]
    processing_time_ms: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AnalysisResultsResponse(BaseModel):
    job_id: uuid.UUID
    detector_results: List[DetectorResultResponse]
    media_info: Dict[str, Any]


class TimelineEvent(BaseModel):
    timestamp: datetime
    event_type: str
    description: str
    details: Dict[str, Any] = {}


class AnalysisTimelineResponse(BaseModel):
    job_id: uuid.UUID
    events: List[TimelineEvent]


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