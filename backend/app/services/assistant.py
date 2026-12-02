import json
import os
from typing import Dict, Any, List, Optional
import google.generativeai as genai
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import uuid
from app.core.config import settings
from app.models.investigation import Investigation
from app.models.evidence_item import EvidenceItem
from app.models.detector_result import DetectorResult
from app.models.media_asset import MediaAsset
from app.models.provenance_record import ProvenanceRecord
from app.models.analysis_job import AnalysisJob
from app.schemas.assistant import Finding, InvestigationSummary


# Configure Gemini
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


SYSTEM_PROMPT = """You are TRUSTPIXEL Evidence Intelligence Assistant.

Your responsibility is to explain digital media forensic findings using only supplied evidence.

You must:
1. Never invent detector outputs.
2. Never claim certainty without sufficient evidence.
3. Distinguish synthetic-media detection from provenance.
4. Explain every relevant detector limitation.
5. Identify contradictory findings.
6. Separate observations from interpretations.
7. Never treat missing metadata as proof of forgery.
8. Never claim that a valid C2PA credential proves the truth of the media's content.
9. Never alter original detector scores.
10. Return valid structured JSON following the supplied response schema.

If the evidence is insufficient, return INCONCLUSIVE.

Do not make legal, criminal or identity determinations.

Every conclusion must be traceable to supplied evidence IDs and detector versions."""


async def ask_assistant(
    question: str,
    investigation: Optional[Investigation],
    db: AsyncSession,
) -> Dict[str, Any]:
    """Ask the AI assistant about investigation findings."""

    # Gather evidence context
    context = await gather_evidence_context(investigation, db)

    if not context["has_evidence"]:
        return {
            "question": question,
            "answer": "No investigation evidence available to answer this question. Please run an analysis first.",
            "sources": [],
            "confidence": 0.0,
            "model_version": settings.GEMINI_MODEL,
        }

    # Build prompt
    prompt = build_prompt(question, context)

    # Call Gemini
    try:
        model = genai.GenerativeModel(settings.GEMINI_MODEL)
        response = await model.generate_content_async(
            [SYSTEM_PROMPT, prompt],
            generation_config=genai.GenerationConfig(
                temperature=0.1,
                max_output_tokens=4096,
                response_mime_type="application/json",
            ),
        )

        # Parse response
        result = json.loads(response.text)
        return {
            "question": question,
            "answer": result.get("answer", ""),
            "sources": result.get("sources", []),
            "confidence": result.get("confidence", 0.5),
            "model_version": settings.GEMINI_MODEL,
        }

    except Exception as e:
        return {
            "question": question,
            "answer": f"Error generating response: {str(e)}",
            "sources": [],
            "confidence": 0.0,
            "model_version": settings.GEMINI_MODEL,
        }


async def gather_evidence_context(
    investigation: Optional[Investigation],
    db: AsyncSession,
) -> Dict[str, Any]:
    """Gather all evidence for an investigation."""
    if not investigation:
        return {"has_evidence": False, "evidence": []}

    # Load investigation with all relations
    result = await db.execute(
        select(Investigation)
        .options(
            selectinload(Investigation.media_assets).selectinload(MediaAsset.analysis_jobs).selectinload(AnalysisJob.detector_results),
            selectinload(Investigation.evidence_items),
            selectinload(Investigation.media_assets).selectinload(MediaAsset.provenance_records),
        )
        .where(Investigation.id == investigation.id)
    )
    inv = result.scalar_one_or_none()

    if not inv:
        return {"has_evidence": False, "evidence": []}

    evidence = []

    # Detector results
    for media in inv.media_assets:
        for job in media.analysis_jobs:
            for dr in job.detector_results:
                if dr.label and dr.confidence is not None:
                    evidence.append({
                        "type": "detector_result",
                        "source": dr.detector_name,
                        "model_version": dr.model_version,
                        "label": dr.label,
                        "confidence": dr.confidence,
                        "media_id": str(media.id),
                        "media_type": media.media_type,
                        "evidence_id": str(dr.id),
                    })

    # Evidence items
    for ei in inv.evidence_items:
        evidence.append({
            "type": "evidence_item",
            "category": ei.category,
            "severity": ei.severity,
            "title": ei.title,
            "description": ei.description,
            "evidence_id": str(ei.id),
            "media_id": str(ei.media_id) if ei.media_id else None,
        })

    # Provenance
    for media in inv.media_assets:
        for prov in media.provenance_records:
            evidence.append({
                "type": "provenance",
                "validation_status": prov.validation_status,
                "manifest": prov.manifest_data,
                "trust_anchors": prov.trust_anchors,
                "errors": prov.validation_errors,
                "media_id": str(media.id),
            })

    return {
        "has_evidence": len(evidence) > 0,
        "investigation_id": str(inv.id),
        "investigation_title": inv.title,
        "evidence": evidence,
    }


def build_prompt(question: str, context: Dict[str, Any]) -> str:
    """Build prompt for Gemini."""
    evidence_json = json.dumps(context["evidence"], indent=2, default=str)

    return f"""Investigation: {context.get('investigation_title', 'Unknown')} (ID: {context.get('investigation_id', 'Unknown')})

Available Evidence:
{evidence_json}

Question: {question}

Respond with valid JSON in this format:
{{
  "answer": "Your detailed answer based only on the supplied evidence",
  "sources": [
    {{
      "evidence_id": "uuid",
      "type": "detector_result|evidence_item|provenance",
      "description": "What this source shows"
    }}
  ],
  "confidence": 0.0-1.0
}}

Important: Only use the evidence provided. Do not invent findings. If evidence is insufficient, state that clearly."""


async def generate_gemini_report(report_id: uuid.UUID, db: AsyncSession) -> InvestigationSummary:
    """Generate structured investigation report using Gemini."""
    # This would be called from report generation
    # For now, return a basic structure
    return InvestigationSummary(
        asset_type="unknown",
        investigation_status="completed",
        findings=[],
        overall_assessment="inconclusive",
        recommendations=["Seek original source media", "Verify provenance"],
        generated_at=datetime.now(timezone.utc),
        model_version=settings.GEMINI_MODEL,
    )


from datetime import datetime, timezone