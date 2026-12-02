from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid


class EvidenceItemResponse(BaseModel):
    id: uuid.UUID
    investigation_id: uuid.UUID
    media_id: Optional[uuid.UUID] = None
    category: str
    severity: str
    title: str
    description: str
    evidence_data: Dict[str, Any]
    detector_result_id: Optional[uuid.UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True


class EvidenceListResponse(BaseModel):
    evidence_items: List[EvidenceItemResponse]
    total: int
    categories: Dict[str, int]
    severities: Dict[str, int]


class EvidenceFusionRequest(BaseModel):
    investigation_id: uuid.UUID


class EvidenceFusionResponse(BaseModel):
    investigation_id: uuid.UUID
    overall_assessment: str
    evidence_summary: Dict[str, Any]
    contradictory_findings: List[Dict[str, Any]]
    recommendations: List[str]
    generated_at: datetime