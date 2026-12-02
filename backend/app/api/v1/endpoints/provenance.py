from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord, ProvenanceStatus
from app.services.provenance import verify_c2pa
from app.schemas.provenance import (
    ProvenanceVerifyRequest,
    ProvenanceVerifyResponse,
    ProvenanceRecordResponse,
)

router = APIRouter()


@router.post("/verify/{media_id}", response_model=ProvenanceVerifyResponse)
async def verify_provenance(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify media ownership
    result = await db.execute(
        select(MediaAsset)
        .join(MediaAsset.investigation)
        .where(MediaAsset.id == media_id, MediaAsset.investigation.has(user_id=current_user.id))
    )
    media = result.scalar_one_or_none()

    if not media:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found",
        )

    # Verify C2PA
    verification_result = await verify_c2pa(media)

    # Update or create provenance record
    prov_result = await db.execute(
        select(ProvenanceRecord).where(ProvenanceRecord.media_id == media_id)
    )
    provenance = prov_result.scalar_one_or_none()

    if provenance:
        provenance.validation_status = verification_result["status"]
        provenance.manifest_data = verification_result["manifest"]
        provenance.trust_anchors = verification_result["trust_anchors"]
        provenance.validation_errors = verification_result["errors"]
        provenance.c2pa_version = verification_result.get("c2pa_version")
        provenance.claim_generator = verification_result.get("claim_generator")
        provenance.verified_at = datetime.now(timezone.utc)
    else:
        provenance = ProvenanceRecord(
            media_id=media_id,
            validation_status=verification_result["status"],
            manifest_data=verification_result["manifest"],
            trust_anchors=verification_result["trust_anchors"],
            validation_errors=verification_result["errors"],
            c2pa_version=verification_result.get("c2pa_version"),
            claim_generator=verification_result.get("claim_generator"),
            verified_at=datetime.now(timezone.utc),
        )
        db.add(provenance)

    await db.commit()
    await db.refresh(provenance)

    return ProvenanceVerifyResponse(
        media_id=media_id,
        validation_status=verification_result["status"],
        manifest_data=verification_result["manifest"],
        trust_anchors=verification_result["trust_anchors"],
        validation_errors=verification_result["errors"],
        c2pa_version=verification_result.get("c2pa_version"),
        claim_generator=verification_result.get("claim_generator"),
        verified_at=provenance.verified_at,
    )


@router.get("/{media_id}", response_model=ProvenanceRecordResponse)
async def get_provenance(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ProvenanceRecord)
        .join(MediaAsset)
        .join(MediaAsset.investigation)
        .where(ProvenanceRecord.media_id == media_id, MediaAsset.investigation.has(user_id=current_user.id))
    )
    provenance = result.scalar_one_or_none()

    if not provenance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Provenance record not found",
        )

    return ProvenanceRecordResponse.model_validate(provenance)


from datetime import datetime, timezone