from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
import hashlib
import magic
from datetime import datetime, timezone
from app.core.config import settings
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.investigation import Investigation
from app.models.media_asset import MediaAsset, MediaType
from app.models.analysis_job import AnalysisJob, JobStatus
from app.services.storage import storage_service
from app.services.media_validation import validate_media_file
from app.schemas.media import MediaUploadResponse, MediaResponse, MediaPreviewResponse, MediaHashResponse

router = APIRouter()

# Allowed MIME types
ALLOWED_MIME_TYPES = {
    "image": ["image/jpeg", "image/png", "image/webp"],
    "video": ["video/mp4", "video/quicktime", "video/webm"],
    "audio": ["audio/wav", "audio/mpeg", "audio/mp4", "audio/flac"],
}

ALLOWED_EXTENSIONS = {
    "image": [".jpg", ".jpeg", ".png", ".webp"],
    "video": [".mp4", ".mov", ".webm"],
    "audio": [".wav", ".mp3", ".m4a", ".flac"],
}


@router.post("/upload", response_model=MediaUploadResponse)
async def upload_media(
    file: UploadFile = File(...),
    investigation_id: uuid.UUID = Form(...),
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Verify investigation ownership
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

    # Read file content
    content = await file.read()
    file_size = len(content)

    # Check file size
    if file_size > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds maximum allowed ({settings.MAX_UPLOAD_SIZE_MB}MB)",
        )

    # Validate file using magic bytes
    mime_type = magic.from_buffer(content, mime=True)
    media_type = determine_media_type(mime_type)

    if not media_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {mime_type}",
        )

    # Additional validation
    validation_result = await validate_media_file(content, media_type, mime_type)
    if not validation_result.valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=validation_result.error,
        )

    # Calculate SHA-256
    sha256_hash = hashlib.sha256(content).hexdigest()

    # Check for duplicate
    existing = await db.execute(
        select(MediaAsset).where(MediaAsset.sha256 == sha256_hash)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="File with this hash already exists",
        )

    # Store file
    storage_path = await storage_service.upload(
        content=content,
        bucket=settings.STORAGE_BUCKET_EVIDENCE,
        path=f"{investigation_id}/{sha256_hash[:8]}",
    )

    # Extract metadata
    metadata = await extract_metadata(content, media_type, mime_type)

    # Create media asset record
    media_asset = MediaAsset(
        investigation_id=investigation_id,
        media_type=media_type,
        original_filename=file.filename,
        mime_type=mime_type,
        file_size=file_size,
        sha256=sha256_hash,
        storage_path=storage_path,
        width=metadata.get("width"),
        height=metadata.get("height"),
        duration_seconds=metadata.get("duration"),
        metadata=metadata,
    )
    db.add(media_asset)
    await db.commit()
    await db.refresh(media_asset)

    return MediaUploadResponse(
        success=True,
        media_id=media_asset.id,
        investigation_id=investigation_id,
        sha256=sha256_hash,
        media_type=media_type,
        status="queued",
        message="Media securely received",
    )


@router.get("/{media_id}", response_model=MediaResponse)
async def get_media(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(MediaAsset)
        .options(selectinload(MediaAsset.analysis_jobs))
        .join(Investigation)
        .where(MediaAsset.id == media_id, Investigation.user_id == current_user.id)
    )
    media = result.scalar_one_or_none()

    if not media:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found",
        )

    return MediaResponse.model_validate(media)


@router.get("/{media_id}/preview", response_model=MediaPreviewResponse)
async def get_media_preview(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(MediaAsset)
        .join(Investigation)
        .where(MediaAsset.id == media_id, Investigation.user_id == current_user.id)
    )
    media = result.scalar_one_or_none()

    if not media:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found",
        )

    # Generate signed URL
    preview_url = await storage_service.get_signed_url(
        bucket=settings.STORAGE_BUCKET_EVIDENCE,
        path=media.storage_path,
        expires_in=3600,  # 1 hour
    )

    return MediaPreviewResponse(
        media_id=media_id,
        preview_url=preview_url,
        expires_at=datetime.now(timezone.utc).replace(hour=datetime.now().hour + 1),
    )


@router.get("/{media_id}/hash", response_model=MediaHashResponse)
async def get_media_hash(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(MediaAsset)
        .join(Investigation)
        .where(MediaAsset.id == media_id, Investigation.user_id == current_user.id)
    )
    media = result.scalar_one_or_none()

    if not media:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found",
        )

    return MediaHashResponse(
        media_id=media_id,
        sha256=media.sha256,
        algorithm="SHA-256",
    )


@router.delete("/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_media(
    media_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(MediaAsset)
        .join(Investigation)
        .where(MediaAsset.id == media_id, Investigation.user_id == current_user.id)
    )
    media = result.scalar_one_or_none()

    if not media:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found",
        )

    # Delete from storage
    await storage_service.delete(
        bucket=settings.STORAGE_BUCKET_EVIDENCE,
        path=media.storage_path,
    )

    await db.delete(media)
    await db.commit()


def determine_media_type(mime_type: str) -> Optional[str]:
    for media_type, types in ALLOWED_MIME_TYPES.items():
        if mime_type in types:
            return media_type
    return None


async def extract_metadata(content: bytes, media_type: str, mime_type: str) -> dict:
    metadata = {}
    # This would be expanded with actual extraction logic
    # For now, return empty dict
    return metadata