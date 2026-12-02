from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.investigation import Investigation
from app.models.evidence_item import EvidenceItem
from app.models.detector_result import DetectorResult
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord
from app.models.analysis_job import AnalysisJob
from app.services.assistant import ask_assistant
from app.schemas.assistant import AssistantAskRequest, AssistantAskResponse

router = APIRouter()


@router.post("/ask", response_model=AssistantAskResponse)
async def ask_investigation_assistant(
    request: AssistantAskRequest,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # If investigation_id provided, verify ownership
    investigation = None
    if request.investigation_id:
        result = await db.execute(
            select(Investigation).where(
                Investigation.id == request.investigation_id,
                Investigation.user_id == current_user.id
            )
        )
        investigation = result.scalar_one_or_none()

        if not investigation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Investigation not found",
            )

    # Ask assistant
    response = await ask_assistant(request.question, investigation, db)

    return response