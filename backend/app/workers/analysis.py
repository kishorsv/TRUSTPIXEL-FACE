import asyncio
import uuid
from datetime import datetime, timezone
from celery import shared_task
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload
import structlog

from app.core.config import settings
from app.database.session import Base
from app.models.analysis_job import AnalysisJob, JobStatus
from app.models.detector_result import DetectorResult
from app.models.media_asset import MediaAsset
from app.models.evidence_item import EvidenceItem, EvidenceCategory, EvidenceSeverity
from app.models.provenance_record import ProvenanceRecord
from app.services.storage import storage_service
from app.services.provenance import verify_c2pa
from app.detectors.image.detector import analyze_image
from app.detectors.video.detector import analyze_video
from app.detectors.audio.detector import analyze_audio

logger = structlog.get_logger()

# Create async engine for workers
worker_engine = create_async_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
)

WorkerAsyncSession = async_sessionmaker(
    worker_engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def process_media(self, job_id: str, media_id: str, options: dict):
    """Process media through the analysis pipeline."""
    return asyncio.run(_process_media_async(job_id, media_id, options))


async def _process_media_async(job_id: str, media_id: str, options: dict):
    job_uuid = uuid.UUID(job_id)
    media_uuid = uuid.UUID(media_id)

    async with WorkerAsyncSession() as db:
        try            # Update job status to processing
            await db.execute(
                update(AnalysisJob)
                .where(AnalysisJob.id == job_uuid)
                .values(
                    status=JobStatus.PROCESSING,
                    started_at=datetime.now(timezone.utc),
                    progress=10,
                    current_step="validation",
                )
            )
            await db.commit()

            # Get media asset
            result = await db.execute(
                select(MediaAsset)
                .options(selectinload(MediaAsset.investigation))
                .where(MediaAsset.id == media_uuid)
            )
            media = result.scalar_one_or_none()

            if not media:
                raise Exception("Media not found")

            # Step 1: Validation (already done during upload)
            await update_progress(db, job_uuid, 20, "metadata_extraction")

            # Step 2: Metadata extraction (already stored)
            await update_progress(db, job_uuid, 30, "media_analysis")

            # Step 3: Media analysis based on type
            detector_results = []

            if media.media_type == "image":
                detector_results = await analyze_image(media, db, options)
            elif media.media_type == "video":
                detector_results = await analyze_video(media, db, options)
            elif media.media_type == "audio":
                detector_results = await analyze_audio(media, db, options)

            # Save detector results
            for dr in detector_results:
                detector_result = DetectorResult(
                    job_id=job_uuid,
                    detector_name=dr["detector_name"],
                    model_version=dr["model_version"],
                    label=dr.get("label"),
                    confidence=dr.get("confidence"),
                    raw_output=dr.get("raw_output", {}),
                    processing_time_ms=dr.get("processing_time_ms"),
                )
                db.add(detector_result)

            await update_progress(db, job_uuid, 70, "evidence_fusion")

            # Step 4: Provenance verification
            if settings.ENABLE_C2PA:
                provenance_result = await verify_c2pa(media)
                provenance_record = ProvenanceRecord(
                    media_id=media_uuid,
                    validation_status=provenance_result["status"],
                    manifest_data=provenance_result["manifest"],
                    trust_anchors=provenance_result["trust_anchors"],
                    validation_errors=provenance_result["errors"],
                    c2pa_version=provenance_result.get("c2pa_version"),
                    claim_generator=provenance_result.get("claim_generator"),
                    verified_at=datetime.now(timezone.utc),
                )
                db.add(provenance_record)

            await update_progress(db, job_uuid, 85, "report")

            # Step 5: Mark as completed
            await db.execute(
                update(AnalysisJob)
                .where(AnalysisJob.id == job_uuid)
                .values(
                    status=JobStatus.COMPLETED,
                    completed_at=datetime.now(timezone.utc),
                    progress=100,
                    current_step="completed",
                )
            )
            await db.commit()

            logger.info("Analysis completed", job_id=job_id, media_id=media_id)

        except Exception as exc:
            logger.error("Analysis failed", job_id=job_id, error=str(exc))
            await db.execute(
                update(AnalysisJob)
                .where(AnalysisJob.id == job_uuid)
                .values(
                    status=JobStatus.FAILED,
                    error_code="ANALYSIS_ERROR",
                    error_message=str(exc),
                    completed_at=datetime.now(timezone.utc),
                )
            )
            await db.commit()
            raise


async def update_progress(db: AsyncSession, job_id: uuid.UUID, progress: int, step: str):
    await db.execute(
        update(AnalysisJob)
        .where(AnalysisJob.id == job_id)
        .values(progress=progress, current_step=step)
    )
    await db.commit()