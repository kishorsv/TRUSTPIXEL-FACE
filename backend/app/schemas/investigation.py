from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class InvestigationCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = Field(None, max_length=5000)


class InvestigationUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = Field(None, max_length=5000)


class InvestigationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    description: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None
    media_count: int = 0
    evidence_count: int = 0

    class Config:
        from_attributes = True


class InvestigationDetailResponse(InvestigationResponse):
    media_assets: List["MediaAssetResponse"] = []
    evidence_items: List["EvidenceItemResponse"] = []


class InvestigationList(BaseModel):
    investigations: List[InvestigationResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# Forward references
from app.schemas.media import MediaAssetResponse
from app.schemas.evidence import EvidenceItemResponse

InvestigationDetailResponse.model_rebuild()