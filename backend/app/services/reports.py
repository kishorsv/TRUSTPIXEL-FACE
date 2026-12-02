import json
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.config import settings
from app.services.storage import storage_service
from app.models.report import Report, ReportStatus, ReportFormat
from app.models.investigation import Investigation
from app.models.evidence_item import EvidenceItem
from app.models.detector_result import DetectorResult
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord
from app.models.analysis_job import AnalysisJob
from app.services.assistant import generate_gemini_report


async def generate_investigation_report(
    report_id: uuid.UUID,
    request,
    db: AsyncSession,
):
    """Generate investigation report."""
    # Get report
    result = await db.execute(
        select(Report).where(Report.id == report_id)
    )
    report = result.scalar_one_or_none()

    if not report:
        return

    # Gather all investigation data
    inv_result = await db.execute(
        select(Investigation)
        .options(
            selectinload(Investigation.media_assets).selectinload(MediaAsset.analysis_jobs).selectinload(AnalysisJob.detector_results),
            selectinload(Investigation.evidence_items),
            selectinload(Investigation.media_assets).selectinload(MediaAsset.provenance_records),
        )
        .where(Investigation.id == report.investigation_id)
    )
    investigation = inv_result.scalar_one_or_none()

    if not investigation:
        report.status = ReportStatus.FAILED
        report.error_message = "Investigation not found"
        await db.commit()
        return

    # Build report content
    content = build_report_content(investigation)

    # Generate report based on format
    if request.format == "pdf":
        storage_path, file_size = await generate_pdf_report(report, content)
    elif request.format == "json":
        storage_path, file_size = await generate_json_report(report, content)
    elif request.format == "html":
        storage_path, file_size = await generate_html_report(report, content)
    else:
        storage_path, file_size = await generate_json_report(report, content)

    # Update report
    report.status = ReportStatus.COMPLETED
    report.content = content
    report.storage_path = storage_path
    report.file_size = file_size
    report.completed_at = datetime.now(timezone.utc)

    await db.commit()


def build_report_content(investigation: Investigation) -> Dict[str, Any]:
    """Build structured report content."""
    content = {
        "metadata": {
            "investigation_id": str(investigation.id),
            "title": investigation.title,
            "description": investigation.description,
            "status": investigation.status,
            "created_at": investigation.created_at.isoformat(),
            "completed_at": investigation.completed_at.isoformat() if investigation.completed_at else None,
            "report_generated_at": datetime.now(timezone.utc).isoformat(),
        },
        "executive_summary": "",
        "media_assets": [],
        "evidence_summary": {},
        "detailed_findings": [],
        "provenance": [],
        "limitations": [],
        "recommendations": [],
    }

    # Media assets
    for media in investigation.media_assets:
        media_info = {
            "id": str(media.id),
            "type": media.media_type,
            "filename": media.original_filename,
            "mime_type": media.mime_type,
            "file_size": media.file_size,
            "sha256": media.sha256,
            "width": media.width,
            "height": media.height,
            "duration_seconds": media.duration_seconds,
            "analysis_jobs": [],
        }

        for job in media.analysis_jobs:
            job_info = {
                "id": str(job.id),
                "status": job.status,
                "pipeline_version": job.pipeline_version,
                "detector_results": [],
            }

            for dr in job.detector_results:
                job_info["detector_results"].append({
                    "detector": dr.detector_name,
                    "model_version": dr.model_version,
                    "label": dr.label,
                    "confidence": dr.confidence,
                    "processing_time_ms": dr.processing_time_ms,
                })

            media_info["analysis_jobs"].append(job_info)

        content["media_assets"].append(media_info)

    # Evidence items
    evidence_by_category = {}
    for evidence in investigation.evidence_items:
        cat = evidence.category
        if cat not in evidence_by_category:
            evidence_by_category[cat] = []
        evidence_by_category[cat].append({
            "id": str(evidence.id),
            "severity": evidence.severity,
            "title": evidence.title,
            "description": evidence.description,
            "data": evidence.evidence_data,
        })

    content["evidence_summary"] = {
        cat: {"count": len(items), "items": items}
        for cat, items in evidence_by_category.items()
    }

    # Detailed findings
    content["detailed_findings"] = [
        {
            "category": e.category,
            "severity": e.severity,
            "title": e.title,
            "description": e.description,
            "evidence_data": e.evidence_data,
        }
        for e in investigation.evidence_items
    ]

    # Provenance
    for media in investigation.media_assets:
        for prov in media.provenance_records:
            content["provenance"].append({
                "media_id": str(media.id),
                "validation_status": prov.validation_status,
                "manifest": prov.manifest_data,
                "trust_anchors": prov.trust_anchors,
                "errors": prov.validation_errors,
                "c2pa_version": prov.c2pa_version,
                "claim_generator": prov.claim_generator,
            })

    # Generate executive summary
    content["executive_summary"] = generate_executive_summary(content)

    # Limitations
    content["limitations"] = [
        "Detector results are probabilistic and may produce false positives/negatives.",
        "Models may not generalize to unseen generation methods.",
        "Absence of detected manipulation does not prove authenticity.",
        "Metadata can be stripped or modified without leaving traces.",
        "C2PA credentials verify cryptographic provenance, not content truthfulness.",
        "Analysis limited to submitted media; original source not available.",
    ]

    # Recommendations
    content["recommendations"] = [
        "Seek original source media for comparison.",
        "Verify provenance through alternative channels.",
        "Consider expert forensic analysis for legal proceedings.",
        "Re-analyze with updated models as they become available.",
    ]

    return content


def generate_executive_summary(content: Dict) -> str:
    """Generate executive summary from report content."""
    media_count = len(content["media_assets"])
    evidence_total = sum(cat["count"] for cat in content["evidence_summary"].values())

    summary = f"This investigation analyzed {media_count} media asset(s) and identified {evidence_total} forensic evidence item(s). "

    # Check for high-severity findings
    high_severity = []
    for cat, data in content["evidence_summary"].items():
        for item in data["items"]:
            if item["severity"] in ["critical", "high"]:
                high_severity.append(f"{item['title']} ({item['severity']})")

    if high_severity:
        summary += f"High-confidence indicators detected: {', '.join(high_severity[:3])}. "
    elif evidence_total > 0:
        summary += "Evidence items detected but no high-confidence manipulation indicators. "
    else:
        summary += "No forensic evidence items were generated. "

    # Provenance
    valid_provenance = any(
        p["validation_status"] == "valid" for p in content["provenance"]
    )
    if valid_provenance:
        summary += "Valid C2PA provenance credentials were verified. "
    elif content["provenance"]:
        summary += "No valid C2PA provenance found. "

    summary += "See detailed findings and limitations for complete analysis."
    return summary


async def generate_pdf_report(report: Report, content: Dict) -> tuple:
    """Generate PDF report."""
    # For now, generate HTML and convert to PDF placeholder
    # In production, use weasyprint or similar
    html_content = generate_html_content(content)
    return await generate_html_report(report, content)


async def generate_json_report(report: Report, content: Dict) -> tuple:
    """Generate JSON report."""
    json_data = json.dumps(content, indent=2, default=str)
    filename = f"{report.investigation_id}/{report.id}.json"

    await storage_service.upload(
        content=json_data.encode(),
        bucket=settings.STORAGE_BUCKET_REPORTS,
        path=filename,
        content_type="application/json",
    )

    return filename, len(json_data)


async def generate_html_report(report: Report, content: Dict) -> tuple:
    """Generate HTML report."""
    html_content = generate_html_content(content)
    filename = f"{report.investigation_id}/{report.id}.html"

    await storage_service.upload(
        content=html_content.encode(),
        bucket=settings.STORAGE_BUCKET_REPORTS,
        path=filename,
        content_type="text/html",
    )

    return filename, len(html_content)


def generate_html_content(content: Dict) -> str:
    """Generate HTML report content."""
    return f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{content['metadata']['title']} - TRUSTPIXEL Report</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; background: #080D1B; color: #fff; }}
        h1, h2, h3 {{ color: #3987FF; }}
        .card {{ background: rgba(17, 26, 46, 0.7); border: 1px solid rgba(57, 135, 255, 0.15); border-radius: 12px; padding: 20px; margin: 20px 0; }}
        .badge {{ display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-right: 8px; }}
        .badge-critical {{ background: rgba(234, 88, 12, 0.2); color: #fb923c; border: 1px solid rgba(234, 88, 12, 0.3); }}
        .badge-high {{ background: rgba(234, 88, 12, 0.2); color: #fb923c; border: 1px solid rgba(234, 88, 12, 0.3); }}
        .badge-medium {{ background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }}
        .badge-low {{ background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }}
        .badge-info {{ background: rgba(57, 135, 255, 0.2); color: #93c5fd; border: 1px solid rgba(57, 135, 255, 0.3); }}
        pre {{ background: #0f1a33; padding: 16px; border-radius: 8px; overflow-x: auto; }}
    </style>
</head>
<body>
    <h1>TRUSTPIXEL Investigation Report</h1>
    <div class="card">
        <h2>Executive Summary</h2>
        <p>{content['executive_summary']}</p>
    </div>

    <div class="card">
        <h2>Investigation Metadata</h2>
        <pre>{json.dumps(content['metadata'], indent=2, default=str)}</pre>
    </div>

    <div class="card">
        <h2>Media Assets ({len(content['media_assets'])})</h2>
        {''.join(f'<div class="card"><h3>{m["filename"] or m["id"]}</h3><pre>{json.dumps(m, indent=2, default=str)}</pre></div>' for m in content['media_assets'])}
    </div>

    <div class="card">
        <h2>Evidence Summary</h2>
        {''.join(f'<h3>{cat} ({data["count"]})</h3><ul>{"".join(f"<li><span class=\"badge badge-{item['severity']}\">{item['severity']}</span> {item['title']}</li>" for item in data['items'])}</ul>' for cat, data in content['evidence_summary'].items())}
    </div>

    <div class="card">
        <h2>Provenance</h2>
        {''.join(f'<div class="card"><h3>Media {p["media_id"]}</h3><p>Status: <span class="badge badge-{{"valid": "info", "invalid": "critical", "not_found": "low"}}.get(p["validation_status"], "low")}">{p["validation_status"]}</span></p><pre>{json.dumps(p, indent=2, default=str)}</pre></div>' for p in content['provenance'])}
    </div>

    <div class="card">
        <h2>Limitations</h2>
        <ul>{''.join(f'<li>{l}</li>' for l in content['limitations'])}</ul>
    </div>

    <div class="card">
        <h2>Recommendations</h2>
        <ul>{''.join(f'<li>{r}</li>' for r in content['recommendations'])}</ul>
    </div>
</body>
</html>"""