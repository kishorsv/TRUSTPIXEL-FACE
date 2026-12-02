from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.model_registry import ModelRegistry, ModelType, ModelStatus
from app.schemas.detector import DetectorListResponse, DetectorInfo

router = APIRouter()


@router.get("", response_model=DetectorListResponse)
async def list_models(
    model_type: str = None,
    status: str = None,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(ModelRegistry)

    if model_type:
        try:
            type_enum = ModelType(model_type)
            query = query.where(ModelRegistry.model_type == type_enum)
        except ValueError:
            pass

    if status:
        try:
            status_enum = ModelStatus(status)
            query = query.where(ModelRegistry.status == status_enum)
        except ValueError:
            pass

    query = query.order_by(ModelRegistry.name, ModelRegistry.version)
    result = await db.execute(query)
    models = result.scalars().all()

    return DetectorListResponse(
        detectors=[DetectorInfo.model_validate(m) for m in models]
    )


@router.get("/{model_id}", response_model=DetectorInfo)
async def get_model(
    model_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ModelRegistry).where(ModelRegistry.id == model_id)
    )
    model = result.scalar_one_or_none()

    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found",
        )

    return DetectorInfo.model_validate(model)