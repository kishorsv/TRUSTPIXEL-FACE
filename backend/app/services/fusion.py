from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.media_asset import MediaAsset
from app.models.detector_result import DetectorResult
from app.models.provenance_record import ProvenanceRecord, ProvenanceStatus
from app.models.evidence_item import EvidenceCategory, EvidenceSeverity
from app.models.analysis_job import AnalysisJob
from app.models.investigation import Investigation
from datetime import datetime, timezone


async def fuse_evidence(
    investigation: Investigation,
    media_assets: List[MediaAsset],
    db: AsyncSession,
) -> Dict[str, Any]:
    """Fuse evidence from multiple sources into a unified assessment."""

    evidence_items = []
    evidence_summary = {
        "pixel": {"count": 0, "indicators": []},
        "model": {"count": 0, "indicators": []},
        "metadata": {"count": 0, "indicators": []},
        "provenance": {"count": 0, "indicators": []},
        "temporal": {"count": 0, "indicators": []},
        "audio": {"count": 0, "indicators": []},
        "synchronization": {"count": 0, "indicators": []},
        "cross_media": {"count": 0, "indicators": []},
    }

    contradictory_findings = []
    detector_results_by_media = {}

    # Collect all detector results
    for media in media_assets:
        for job in media.analysis_jobs:
            if job.status == "completed":
                for dr in job.detector_results:
                    key = f"{media.id}:{dr.detector_name}"
                    detector_results_by_media[key] = dr

                    # Create evidence from detector result
                    if dr.label and dr.confidence is not None:
                        evidence = create_evidence_from_detector(media, dr)
                        if evidence:
                            evidence_items.append(evidence)
                            update_summary(evidence_summary, evidence)

    # Process provenance records
    for media in media_assets:
        for prov in media.provenance_records:
            evidence = create_evidence_from_provenance(media, prov)
            if evidence:
                evidence_items.append(evidence)
                update_summary(evidence_summary, evidence)

    # Check for contradictions
    contradictory_findings = find_contradictions(detector_results_by_media)

    # Determine overall assessment
    overall_assessment = determine_overall_assessment(evidence_summary, contradictory_findings)

    # Generate recommendations
    recommendations = generate_recommendations(evidence_summary, contradictory_findings, overall_assessment)

    return {
        "evidence_items": evidence_items,
        "evidence_summary": evidence_summary,
        "contradictory_findings": contradictory_findings,
        "overall_assessment": overall_assessment,
        "recommendations": recommendations,
    }


def create_evidence_from_detector(media: MediaAsset, dr: DetectorResult) -> Optional[Dict[str, Any]]:
    """Create evidence item from detector result."""
    if not dr.label or dr.confidence is None:
        return None

    # Map detector to category
    category_map = {
        "smaug_image_detector": EvidenceCategory.MODEL,
        "ela_analyzer": EvidenceCategory.PIXEL,
        "exif_analyzer": EvidenceCategory.METADATA,
        "c2pa_verifier": EvidenceCategory.PROVENANCE,
        "temporal_analyzer": EvidenceCategory.TEMPORAL,
        "audio_deepfake_detector": EvidenceCategory.AUDIO,
        "sync_analyzer": EvidenceCategory.SYNCHRONIZATION,
    }

    category = category_map.get(dr.detector_name, EvidenceCategory.MODEL)

    # Determine severity based on confidence and label
    severity = determine_severity(dr.label, dr.confidence, category)

    return {
        "media_id": media.id,
        "category": category.value,
        "severity": severity.value,
        "title": f"{dr.detector_name}: {dr.label}",
        "description": f"Detector '{dr.detector_name}' (v{dr.model_version}) returned '{dr.label}' with {dr.confidence:.2%} confidence.",
        "data": {
            "detector": dr.detector_name,
            "model_version": dr.model_version,
            "label": dr.label,
            "confidence": dr.confidence,
            "raw_output": dr.raw_output,
        },
        "detector_result_id": dr.id,
    }


def create_evidence_from_provenance(media: MediaAsset, prov: ProvenanceRecord) -> Optional[Dict[str, Any]]:
    """Create evidence item from provenance record."""
    if prov.validation_status == ProvenanceStatus.VALID:
        severity = EvidenceSeverity.INFO
        title = "Valid C2PA Provenance"
        description = f"C2PA manifest verified. Claim generator: {prov.claim_generator or 'Unknown'}"
    elif prov.validation_status == ProvenanceStatus.INVALID:
        severity = EvidenceSeverity.HIGH
        title = "Invalid C2PA Provenance"
        description = f"C2PA manifest validation failed: {', '.join(prov.validation_errors)}"
    elif prov.validation_status == ProvenanceStatus.NOT_FOUND:
        severity = EvidenceSeverity.LOW
        title = "No C2PA Provenance Found"
        description = "No verifiable C2PA credentials found in media."
    else:
        severity = EvidenceSeverity.LOW
        title = "Provenance Verification Error"
        description = f"C2PA verification encountered errors: {', '.join(prov.validation_errors)}"

    return {
        "media_id": media.id,
        "category": EvidenceCategory.PROVENANCE.value,
        "severity": severity.value,
        "title": title,
        "description": description,
        "data": {
            "validation_status": prov.validation_status.value,
            "manifest": prov.manifest_data,
            "trust_anchors": prov.trust_anchors,
            "errors": prov.validation_errors,
            "c2pa_version": prov.c2pa_version,
            "claim_generator": prov.claim_generator,
        },
        "detector_result_id": None,
    }


def determine_severity(label: str, confidence: float, category: EvidenceCategory) -> EvidenceSeverity:
    """Determine evidence severity based on label and confidence."""
    # High confidence manipulation/synthetic indicators
    if category == EvidenceCategory.MODEL:
        if label.lower() in ["synthetic", "ai_generated", "deepfake", "manipulated"]:
            if confidence > 0.9:
                return EvidenceSeverity.CRITICAL
            elif confidence > 0.7:
                return EvidenceSeverity.HIGH
            elif confidence > 0.5:
                return EvidenceSeverity.MEDIUM
            else:
                return EvidenceSeverity.LOW

    # Pixel-level anomalies
    if category == EvidenceCategory.PIXEL:
        if label.lower() in ["manipulation_detected", "splicing", "cloning", "inpainting"]:
            if confidence > 0.8:
                return EvidenceSeverity.HIGH
            elif confidence > 0.5:
                return EvidenceSeverity.MEDIUM
            else:
                return EvidenceSeverity.LOW

    # Metadata anomalies
    if category == EvidenceCategory.METADATA:
        if label.lower() in ["inconsistent", "edited", "stripped", "anomalous"]:
            return EvidenceSeverity.MEDIUM

    # Provenance
    if category == EvidenceCategory.PROVENANCE:
        if label == "valid":
            return EvidenceSeverity.INFO
        elif label == "invalid":
            return EvidenceSeverity.HIGH
        else:
            return EvidenceSeverity.LOW

    # Temporal
    if category == EvidenceCategory.TEMPORAL:
        if confidence > 0.7:
            return EvidenceSeverity.HIGH
        elif confidence > 0.5:
            return EvidenceSeverity.MEDIUM

    # Audio
    if category == EvidenceCategory.AUDIO:
        if label.lower() in ["synthetic", "deepfake", "manipulated"]:
            if confidence > 0.8:
                return EvidenceSeverity.CRITICAL
            elif confidence > 0.6:
                return EvidenceSeverity.HIGH

    # Sync
    if category == EvidenceCategory.SYNCHRONIZATION:
        if label.lower() in ["desync", "mismatch", "tampered"]:
            if confidence > 0.7:
                return EvidenceSeverity.HIGH
            elif confidence > 0.5:
                return EvidenceSeverity.MEDIUM

    return EvidenceSeverity.INFO


def update_summary(summary: Dict, evidence: Dict):
    """Update evidence summary with new evidence."""
    cat = evidence["category"]
    if cat in summary:
        summary[cat]["count"] += 1
        summary[cat]["indicators"].append({
            "title": evidence["title"],
            "severity": evidence["severity"],
            "media_id": str(evidence.get("media_id", "")),
        })


def find_contradictions(detector_results: Dict) -> List[Dict[str, Any]]:
    """Find contradictory detector results."""
    contradictions = []

    # Group by media
    by_media = {}
    for key, dr in detector_results.items():
        media_id = key.split(":")[0]
        if media_id not in by_media:
            by_media[media_id] = []
        by_media[media_id].append(dr)

    # Check for contradictions within same media
    for media_id, results in by_media.items():
        if len(results) < 2:
            continue

        # Check for conflicting labels
        synthetic_results = [r for r in results if r.label and r.label.lower() in ["synthetic", "ai_generated", "deepfake"]]
        authentic_results = [r for r in results if r.label and r.label.lower() in ["authentic", "real", "natural"]]

        if synthetic_results and authentic_results:
            for sr in synthetic_results:
                for ar in authentic_results:
                    contradictions.append({
                        "type": "synthetic_vs_authentic",
                        "media_id": media_id,
                        "detector_1": sr.detector_name,
                        "detector_2": ar.detector_name,
                        "label_1": sr.label,
                        "label_2": ar.label,
                        "confidence_1": sr.confidence,
                        "confidence_2": ar.confidence,
                        "description": f"Conflicting assessments: {sr.detector_name} says '{sr.label}' ({sr.confidence:.2%}), {ar.detector_name} says '{ar.label}' ({ar.confidence:.2%})",
                    })

    return contradictions


def determine_overall_assessment(summary: Dict, contradictions: List) -> str:
    """Determine overall investigation assessment."""
    # Check for verified provenance
    prov = summary.get("provenance", {})
    for indicator in prov.get("indicators", []):
        if "Valid C2PA" in indicator["title"]:
            return "verified_provenance"

    # Check for manipulation indicators
    has_high_severity = False
    has_medium_severity = False

    for cat_data in summary.values():
        for indicator in cat_data.get("indicators", []):
            if indicator["severity"] in ["critical", "high"]:
                has_high_severity = True
            elif indicator["severity"] == "medium":
                has_medium_severity = True

    if has_high_severity:
        return "manipulation_indicators"
    elif has_medium_severity:
        return "manipulation_indicators"
    elif contradictions:
        return "inconclusive"
    elif sum(c["count"] for c in summary.values()) == 0:
        return "no_credential_found"
    else:
        return "inconclusive"


def generate_recommendations(summary: Dict, contradictions: List, assessment: str) -> List[str]:
    """Generate investigation recommendations."""
    recommendations = []

    if assessment == "verified_provenance":
        recommendations.append("Provenance verified. Content originates from claimed source with valid C2PA credentials.")
        recommendations.append("Verify trust anchors match expected issuing authority.")

    elif assessment == "manipulation_indicators":
        recommendations.append("Forensic indicators suggest potential manipulation or synthetic generation.")
        recommendations.append("Seek original source media for comparison.")
        recommendations.append("Verify provenance through alternative channels.")
        recommendations.append("Consider expert forensic analysis for legal proceedings.")

    elif assessment == "inconclusive":
        recommendations.append("Evidence is insufficient, weak, or contradictory.")
        recommendations.append("Seek original source media.")
        recommendations.append("Verify provenance through alternative channels.")
        recommendations.append("Consider re-analysis with updated models.")

    elif assessment == "no_credential_found":
        recommendations.append("No verifiable provenance information was found.")
        recommendations.append("Seek original source media.")
        recommendations.append("Verify through alternative channels.")

    # Add specific recommendations based on evidence
    if summary["model"]["count"] > 0:
        recommendations.append("Review AI-generated content detector results with awareness of model limitations.")

    if summary["pixel"]["count"] > 0:
        recommendations.append("Examine pixel-level anomaly visualizations for localization of potential manipulations.")

    if summary["metadata"]["count"] > 0:
        recommendations.append("Investigate metadata inconsistencies for signs of editing or stripping.")

    if summary["temporal"]["count"] > 0:
        recommendations.append("Review temporal analysis for frame-level inconsistencies in video content.")

    if summary["audio"]["count"] > 0:
        recommendations.append("Analyze audio spectrograms and synthetic speech detection results.")

    if summary["synchronization"]["count"] > 0:
        recommendations.append("Verify audio-video synchronization for signs of tampering.")

    if contradictions:
        recommendations.append("Investigate contradictory detector results - consider model ensemble limitations.")

    return recommendations