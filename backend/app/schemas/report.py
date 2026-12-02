from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid


class ReportGenerateRequest(BaseModel):
    format: str = Field(default="pdf", pattern="^(pdf|json|html)$")
    include_raw_data: bool = False


class ReportGenerateResponse(BaseModel):
    report_id: uuid.UUID
    status: str
    message: str


class ReportResponse(BaseModel):
    id: uuid.UUID
    investigation_id: uuid.UUID
    status: str
    format: str
    title: str
    executive_summary: Optional[str] = None
    content: Dict[str, Any]
    storage_path: Optional[str] = None
    file_size: Optional[int] = None
    generated_by: str
    model_version: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ReportDownloadResponse(BaseModel):
    report_id: uuid.UUID
    download_url: str
    expires_at: datetime
    filename: str