import subprocess
import json
import tempfile
import os
from typing import Dict, Any, List
from app.core.config import settings
from app.services.storage import storage_service


async def verify_c2pa(media_asset) -> Dict[str, Any]:
    """Verify C2PA credentials for a media asset."""
    # Download file to temp location
    with tempfile.NamedTemporaryFile(delete=False, suffix=f".{media_asset.mime_type.split('/')[-1]}") as tmp:
        try:
            content = await storage_service.download(
                bucket=settings.STORAGE_BUCKET_EVIDENCE,
                path=media_asset.storage_path,
            )
            tmp.write(content)
            tmp_path = tmp.name
        except Exception as e:
            return {
                "status": "error",
                "manifest": {},
                "trust_anchors": [],
                "errors": [f"Failed to download file: {str(e)}"],
            }

    try:
        # Run c2patool to verify
        result = subprocess.run(
            [settings.C2PA_TOOL_PATH, "verify", tmp_path],
            capture_output=True,
            text=True,
            timeout=60,
        )

        if result.returncode == 0:
            # Parse output
            try:
                output = json.loads(result.stdout)
                return {
                    "status": "valid",
                    "manifest": output.get("manifest", {}),
                    "trust_anchors": output.get("trust_anchors", []),
                    "errors": [],
                    "c2pa_version": output.get("c2pa_version"),
                    "claim_generator": output.get("claim_generator"),
                }
            except json.JSONDecodeError:
                return {
                    "status": "valid",
                    "manifest": {"raw_output": result.stdout},
                    "trust_anchors": [],
                    "errors": [],
                }
        else:
            # Check if it's "no manifest found" vs actual error
            if "no manifest" in result.stderr.lower() or "not found" in result.stderr.lower():
                return {
                    "status": "not_found",
                    "manifest": {},
                    "trust_anchors": [],
                    "errors": ["No C2PA manifest found in file"],
                }
            else:
                return {
                    "status": "invalid",
                    "manifest": {},
                    "trust_anchors": [],
                    "errors": [result.stderr or "C2PA verification failed"],
                }

    except subprocess.TimeoutExpired:
        return {
            "status": "error",
            "manifest": {},
            "trust_anchors": [],
            "errors": ["C2PA verification timed out"],
        }
    except FileNotFoundError:
        return {
            "status": "error",
            "manifest": {},
            "trust_anchors": [],
            "errors": ["c2patool not found. Install C2PA tool for provenance verification."],
        }
    except Exception as e:
        return {
            "status": "error",
            "manifest": {},
            "trust_anchors": [],
            "errors": [f"Verification failed: {str(e)}"],
        }
    finally:
        # Clean up temp file
        try:
            os.unlink(tmp_path)
        except Exception:
            pass