from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
from datetime import datetime, timezone
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.media_asset import MediaAsset
from app.models.analysis_job import AnalysisJob, JobStatus
from app.models.detector_result import DetectorResult
from app.workers.celery_app import celery_app
from app.schemas.analysis import (
    AnalysisStartRequest,
    AnalysisStartResponse,
    AnalysisStatusResponse,
    AnalysisResultsResponse,
    AnalysisTimelineResponse,
    DetectorResultResponse,
    TimelineEvent,
)

router = APIRouter()


@router.post("/{media_id}/start", response_model=AnalysisStartResponse)
async def start_analysis(
    media_id: uuid.UUID,
    request: AnalysisStartRequest,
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

    # Check for existing active job
    existing_job = await db.execute(
        select(AnalysisJob)
        .where(AnalysisJob.media_id == media_id, AnalysisJob.status.in_([JobStatus.QUEUED, JobStatus.PROCESSING]))
    )
    if existing_job.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Analysis already in progress for this media",
        )

    # Create analysis job
    job = AnalysisJob(
        media_id=media_id,
        status=JobStatus.QUEUED,
        pipeline_version="1.0.0",
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)

    # Queue the analysis task
    task = celery_app.send_task(
        "app.workers.analysis.process_media",
        args=[str(job.id), str(media_id), request.options or {}],
        task_id=str(job.id),
    )

    return AnalysisStartResponse(
        job_id=job.id,
        status=job.status,
        message="Analysis queued successfully",
    )


@router.get("/{job_id}", response_model=AnalysisStatusResponse)
async def get_analysis_status(
    job_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AnalysisJob)
        .options(selectinload(AnalysisJob.media_asset).selectinload(MediaAsset.investigation))
        .where(AnalysisJob.id == job_id, AnalysisJob.media_asset.has(investigation_id=current_user.id))
    )
    job = result.scalar_one_or_none()

    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis job not found",
        )

    return AnalysisStatusResponse.model_validate(job)


@router.get("/{job_id}/results", response_model=AnalysisResultsResponse)
async def get_analysis_results(
    job_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AnalysisJob)
        .options(
            selectinload(AnalysisJob.detector_results),
            selectinload(AnalysisJob.media_asset),
        )
        .where(AnalysisJob.id == job_id, AnalysisJob.media_asset.has(investigation_id=current_user.id))
    )
    job = result.scalar_one_or_none()

    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis job not found",
        )

    detector_results = [
        DetectorResultResponse.model_validate(dr) for dr in job.detector_results
    ]

    return AnalysisResultsResponse(
        job_id=job_id,
        detector_results=detector_results,
        media_info={
            "media_id": str(job.media_asset.id),
            "media_type": job.media_asset.media_type,
            "filename": job.media_asset.original_filename,
            "sha256": job.media_asset.sha256,
        },
    )


@router.get("/{job_id}/timeline", response_model=AnalysisTimelineResponse)
async def get_analysis_timeline(
    job_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AnalysisJob)
        .options(selectinload(AnalysisJob.detector_results))
        .where(AnalysisJob.id == job_id, AnalysisJob.media_asset.has(investigation_id=current_user.id))
    )
    job = result.scalar_one_or_none()

    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis job not found",
        )

    events = [
        TimelineEvent(
            timestamp=job.created_at,
            event_type="job_created",
            description="Analysis job created and queued",
        ),
    ]

    if job.started_at:
        events.append(TimelineEvent(
            timestamp=job.started_at,
            event_type="job_started",
            description="Analysis processing started",
        ))

    for dr in job.detector_results:
        events.append(TimelineEvent(
            timestamp=dr.created_at,
            event_type="detector_completed",
            description=f"Detector '{dr.detector_name}' completed",
            details={"label": dr.label, "confidence": dr.confidence},
        ))

    if job.completed_at:
        events.append(TimelineEvent(
            timestamp=job.completed_at,
            event_type="job_completed",
            description="Analysis completed" if job.status == JobStatus.COMPLETED else "Analysis failed",
        ))

    return AnalysisTimelineResponse(job_id=job_id, events=events)


@router.post("/{job_id}/retry")
async def retry_analysis(
    job_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AnalysisJob)
        .options(selectinload(AnalysisJob.media_asset))
        .where(AnalysisJob.id == job_id, AnalysisJob.media_asset.has(investigation_id=current_user.id))
    )
    job = result.scalar_one_or_none()

    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis job not found",
        )

    if job.status not in [JobStatus.FAILED, JobStatus.CANCELLED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only retry failed or cancelled jobs",
        )

    # Reset job status
    job.status = JobStatus.QUEUED
    job.error_code = None
    job.error_message = None
    job.progress = 0
    job.current_step = None
    job.started_at = None
    job.completed_at = None
    job.updated_at = datetime.now(timezone.utc)

    # Delete old detector results
    await db.execute(
        select(DetectorResult).where(DetectorResult.job_id == job_id)
    )

    await db.commit()
    await db.refresh(job)

    # Queue new task
    celery_app.send_task(
        "app.workers.analysis.process_media",
        args=[str(job.id), str(job.media_id), {}],
        task_id=str(job.id),
    )

    return {"message": "Analysis retry queued", "job_id": str(job.id)}