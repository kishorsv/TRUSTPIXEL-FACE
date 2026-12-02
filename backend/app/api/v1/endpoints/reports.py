from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
from datetime import datetime, timezone
from app.core.security import get_current_user
from app.database.session import get_db
from app.models.investigation import Investigation
from app.models.report import Report, ReportStatus, ReportFormat
from app.models.evidence_item import EvidenceItem
from app.models.detector_result import DetectorResult
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord
from app.models.analysis_job import AnalysisJob
from app.services.reports import generate_investigation_report
from app.schemas.report import ReportGenerateRequest, ReportGenerateResponse, ReportResponse, ReportDownloadResponse

router = APIRouter()


@router.post("/{investigation_id}/generate", response_model=ReportGenerateResponse)
async def generate_report(
    investigation_id: uuid.UUID,
    request: ReportGenerateRequest,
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

    # Check for existing report
    existing = await db.execute(
        select(Report).where(
            Report.investigation_id == investigation_id,
            Report.status.in_([ReportStatus.GENERATING, ReportStatus.COMPLETED])
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Report generation already in progress or completed",
        )

    # Create report record
    report = Report(
        investigation_id=investigation_id,
        status=ReportStatus.GENERATING,
        format=ReportFormat(request.format),
        title=f"Investigation Report: {investigation.title}",
        generated_by="template",
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    # Generate report asynchronously
    # In production, this would be a Celery task
    try:
        await generate_investigation_report(report.id, request, db)
    except Exception as e:
        report.status = ReportStatus.FAILED
        report.error_message = str(e)
        await db.commit()

    return ReportGenerateResponse(
        report_id=report.id,
        status=report.status,
        message="Report generation started",
    )


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Report)
        .join(Investigation)
        .where(Report.id == report_id, Investigation.user_id == current_user.id)
    )
    report = result.scalar_one_or_none()

    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )

    return ReportResponse.model_validate(report)


@router.get("/{report_id}/download", response_model=ReportDownloadResponse)
async def download_report(
    report_id: uuid.UUID,
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    from app.core.config import settings
    from app.services.storage import storage_service

    result = await db.execute(
        select(Report)
        .join(Investigation)
        .where(Report.id == report_id, Investigation.user_id == current_user.id)
    )
    report = result.scalar_one_or_none()

    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )

    if report.status != ReportStatus.COMPLETED or not report.storage_path:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Report not ready for download",
        )

    download_url = await storage_service.get_signed_url(
        bucket=settings.STORAGE_BUCKET_REPORTS,
        path=report.storage_path,
        expires_in=3600,
    )

    filename = f"trustpixel-report-{investigation_id[:8]}.{report.format}"

    return ReportDownloadResponse(
        report_id=report_id,
        download_url=download_url,
        expires_at=datetime.now(timezone.utc).replace(hour=datetime.now().hour + 1),
        filename=filename,
    )


@router.get("/investigation/{investigation_id}", response_model=list[ReportResponse])
async def list_investigation_reports(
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
    if not inv_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Investigation not found",
        )

    result = await db.execute(
        select(Report)
        .where(Report.investigation_id == investigation_id)
        .order_by(Report.created_at.desc())
    )
    reports = result.scalars().all()

    return [ReportResponse.model_validate(r) for r in reports]