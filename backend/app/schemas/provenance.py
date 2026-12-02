from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid


class ProvenanceVerifyRequest(BaseModel):
    media_id: uuid.UUID


class ProvenanceVerifyResponse(BaseModel):
    media_id: uuid.UUID
    validation_status: str
    manifest_data: Dict[str, Any]
    trust_anchors: List[str]
    validation_errors: List[str]
    c2pa_version: Optional[str] = None
    claim_generator: Optional[str] = None
    verified_at: Optional[datetime] = None


class ProvenanceRecordResponse(BaseModel):
    id: uuid.UUID
    media_id: uuid.UUID
    validation_status: str
    manifest_data: Dict[str, Any]
    trust_anchors: List[str]
    validation_errors: List[str]
    c2pa_version: Optional[str] = None
    claim_generator: Optional[str] = None
    claim_signature: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True