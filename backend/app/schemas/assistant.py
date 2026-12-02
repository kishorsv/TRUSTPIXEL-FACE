from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid


class Finding(BaseModel):
    category: str
    observation: str
    source: str
    confidence: float
    limitations: List[str] = []
    evidence_ids: List[uuid.UUID] = []


class InvestigationSummary(BaseModel):
    asset_type: str
    investigation_status: str
    findings: List[Finding]
    overall_assessment: str
    recommendations: List[str]
    generated_at: datetime
    model_version: str


class AssistantAskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    investigation_id: Optional[uuid.UUID] = None


class AssistantAskResponse(BaseModel):
    question: str
    answer: str
    sources: List[Dict[str, Any]] = []
    confidence: float
    model_version: str