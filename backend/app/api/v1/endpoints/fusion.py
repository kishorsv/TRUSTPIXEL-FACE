from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
from datetime import datetime, timezone
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.investigation import Investigation
from app.models.evidence_item import EvidenceItem, EvidenceCategory, EvidenceSeverity
from app.models.detector_result import DetectorResult
from app.models.analysis_job import AnalysisJob
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord, ProvenanceStatus
from app.services.fusion import fuse_evidence
from app.schemas.evidence import EvidenceFusionResponse

router = APIRouter()


@router.post("/{investigation_id}", response_model=EvidenceFusionResponse)
async def fuse_investigation_evidence(
    investigation_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify investigation ownership
    result = await db.execute(
        select(Investigation).where(
            Investigation.id == investigation_id,
            Investigation.user_id == current_user.id
        )
    )
    investigation = result.scalar_one_or_none()

    if not investigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Investigation not found",
        )

    # Gather all evidence
    media_result = await db.execute(
        select(MediaAsset)
        .options(
            selectinload(MediaAsset.analysis_jobs).selectinload(AnalysisJob.detector_results),
            selectinload(MediaAsset.provenance_records),
        )
        .where(MediaAsset.investigation_id == investigation_id)
    )
    media_assets = media_result.scalars().all()

    # Fuse evidence
    fusion_result = await fuse_evidence(investigation, media_assets, db)

    # Store evidence items
    for evidence in fusion_result["evidence_items"]:
        evidence_item = EvidenceItem(
            investigation_id=investigation_id,
            media_id=evidence.get("media_id"),
            category=evidence["category"],
            severity=evidence["severity"],
            title=evidence["title"],
            description=evidence["description"],
            evidence_data=evidence["data"],
            detector_result_id=evidence.get("detector_result_id"),
        )
        db.add(evidence_item)

    await db.commit()

    return EvidenceFusionResponse(
        investigation_id=investigation_id,
        overall_assessment=fusion_result["overall_assessment"],
        evidence_summary=fusion_result["evidence_summary"],
        contradictory_findings=fusion_result["contradictory_findings"],
        recommendations=fusion_result["recommendations"],
        generated_at=datetime.now(timezone.utc),
    )