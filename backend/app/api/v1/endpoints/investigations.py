from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from typing import Optional
import uuid
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.investigation import Investigation, InvestigationStatus
from app.models.media_asset import MediaAsset
from app.models.evidence_item import EvidenceItem
from app.schemas.investigation import (
    InvestigationCreate,
    InvestigationUpdate,
    InvestigationResponse,
    InvestigationList,
    InvestigationDetailResponse,
)
from app.schemas.evidence import EvidenceItemResponse, EvidenceListResponse

router = APIRouter()


@router.post("", response_model=InvestigationResponse, status_code=status.HTTP_201_CREATED)
async def create_investigation(
    investigation_data: InvestigationCreate,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    investigation = Investigation(
        user_id=current_user.id,
        title=investigation_data.title,
        description=investigation_data.description,
    )
    db.add(investigation)
    await db.commit()
    await db.refresh(investigation)
    return InvestigationResponse.model_validate(investigation)


@router.get("", response_model=InvestigationList)
async def list_investigations(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Investigation).where(Investigation.user_id == current_user.id)

    if status_filter:
        try:
            status_enum = InvestigationStatus(status_filter)
            query = query.where(Investigation.status == status_enum)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status: {status_filter}",
            )

    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0

    # Apply pagination
    query = query.order_by(desc(Investigation.created_at)).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    investigations = result.scalars().all()

    # Get media and evidence counts
    investigation_ids = [inv.id for inv in investigations]
    media_counts = {}
    evidence_counts = {}

    if investigation_ids:
        media_result = await db.execute(
            select(MediaAsset.investigation_id, func.count(MediaAsset.id))
            .where(MediaAsset.investigation_id.in_(investigation_ids))
            .group_by(MediaAsset.investigation_id)
        )
        media_counts = dict(media_result.all())

        evidence_result = await db.execute(
            select(EvidenceItem.investigation_id, func.count(EvidenceItem.id))
            .where(EvidenceItem.investigation_id.in_(investigation_ids))
            .group_by(EvidenceItem.investigation_id)
        )
        evidence_counts = dict(evidence_result.all())

    items = []
    for inv in investigations:
        item = InvestigationResponse.model_validate(inv)
        item.media_count = media_counts.get(inv.id, 0)
        item.evidence_count = evidence_counts.get(inv.id, 0)
        items.append(item)

    return InvestigationList(
        investigations=items,
        total=total,
        page=page,
        page_size=limit,
        total_pages=(total + limit - 1) // limit,
    )


@router.get("/{investigation_id}", response_model=InvestigationDetailResponse)
async def get_investigation(
    investigation_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Investigation)
        .options(
            selectinload(Investigation.media_assets).selectinload(MediaAsset.analysis_jobs),
            selectinload(Investigation.evidence_items),
        )
        .where(Investigation.id == investigation_id, Investigation.user_id == current_user.id)
    )
    investigation = result.scalar_one_or_none()

    if not investigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Investigation not found",
        )

    detail = InvestigationDetailResponse.model_validate(investigation)
    detail.media_count = len(investigation.media_assets)
    detail.evidence_count = len(investigation.evidence_items)
    detail.media_assets = [MediaAssetResponse.model_validate(m) for m in investigation.media_assets]
    detail.evidence_items = [EvidenceItemResponse.model_validate(e) for e in investigation.evidence_items]

    return detail


@router.patch("/{investigation_id}", response_model=InvestigationResponse)
async def update_investigation(
    investigation_id: uuid.UUID,
    update_data: InvestigationUpdate,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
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

    if update_data.title is not None:
        investigation.title = update_data.title
    if update_data.description is not None:
        investigation.description = update_data.description

    await db.commit()
    await db.refresh(investigation)
    return InvestigationResponse.model_validate(investigation)


@router.delete("/{investigation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_investigation(
    investigation_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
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

    await db.delete(investigation)
    await db.commit()


@router.get("/{investigation_id}/evidence", response_model=EvidenceListResponse)
async def get_investigation_evidence(
    investigation_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify ownership
    inv_result = await db.execute(
        select(Investigation).where(
            Investigation.id == investigation_id,
            Investigation.user_id == current_user.id
        )
    )
    investigation = inv_result.scalar_one_or_none()

    if not investigation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Investigation not found",
        )

    evidence_result = await db.execute(
        select(EvidenceItem)
        .where(EvidenceItem.investigation_id == investigation_id)
        .order_by(EvidenceItem.created_at.desc())
    )
    evidence_items = evidence_result.scalars().all()

    # Count by category and severity
    categories = {}
    severities = {}
    for item in evidence_items:
        categories[item.category] = categories.get(item.category, 0) + 1
        severities[item.severity] = severities.get(item.severity, 0) + 1

    return EvidenceListResponse(
        evidence_items=[EvidenceItemResponse.model_validate(e) for e in evidence_items],
        total=len(evidence_items),
        categories=categories,
        severities=severities,
    )


# Forward reference
from app.schemas.media import MediaAssetResponse

InvestigationDetailResponse.model_rebuild()