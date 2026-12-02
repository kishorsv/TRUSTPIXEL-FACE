from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid


class DetectorInfo(BaseModel):
    name: str
    display_name: str
    model_type: str
    version: str
    description: Optional[str] = None
    source: str
    license: Optional[str] = None
    status: str
    metrics: Dict[str, Any] = {}
    input_spec: Dict[str, Any] = {}
    output_spec: Dict[str, Any] = {}
    deployed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DetectorListResponse(BaseModel):
    detectors: List[DetectorInfo]