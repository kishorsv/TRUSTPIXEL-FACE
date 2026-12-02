from dataclasses import dataclass
from typing import Optional
import magic
from PIL import Image
import io


@dataclass
class ValidationResult:
    valid: bool
    error: Optional[str] = None
    metadata: dict = None


# Magic byte signatures for file validation
MAGIC_SIGNATURES = {
    "image/jpeg": [b"\xFF\xD8\xFF"],
    "image/png": [b"\x89\x50\x4E\x47\x0D\x0A\x1A\x0A"],
    "image/webp": [b"RIFF", b"WEBP"],  # RIFF container with WEBP
    "video/mp4": [b"\x00\x00\x00\x18ftypmp4", b"\x00\x00\x00\x1Cftypmp4", b"\x00\x00\x00\x20ftypisom"],
    "video/quicktime": [b"\x00\x00\x00\x14ftypqt", b"\x00\x00\x00\x1Cftypqt"],
    "video/webm": [b"\x1A\x45\xDF\xA3"],  # EBML header
    "audio/wav": [b"RIFF", b"WAVE"],
    "audio/mpeg": [b"\xFF\xFB", b"\xFF\xF3", b"\xFF\xF2", b"ID3"],  # MP3 with or without ID3
    "audio/mp4": [b"\x00\x00\x00\x18ftypM4A", b"\x00\x00\x00\x1CftypM4A"],
    "audio/flac": [b"fLaC"],
}


def validate_magic_bytes(content: bytes, mime_type: str) -> bool:
    """Validate file content matches declared MIME type using magic bytes."""
    signatures = MAGIC_SIGNATURES.get(mime_type, [])
    if not signatures:
        return True  # Unknown type, skip validation

    for sig in signatures:
        if content.startswith(sig):
            return True
        # For RIFF-based formats, check at offset
        if sig == b"RIFF" and len(content) > 12:
            if content[8:12] in [b"WEBP", b"WAVE"]:
                return True
    return False


def check_decompression_bomb(image: Image.Image, max_pixels: int = 89478485) -> bool:
    """Check if image is a decompression bomb (too many pixels)."""
    try:
        pixels = image.width * image.height
        return pixels <= max_pixels
    except Exception:
        return False


async def validate_media_file(
    content: bytes,
    media_type: str,
    mime_type: str,
) -> ValidationResult:
    """Validate uploaded media file."""

    # 1. Validate magic bytes
    if not validate_magic_bytes(content, mime_type):
        return ValidationResult(
            valid=False,
            error=f"File content does not match declared type ({mime_type})",
        )

    # 2. Type-specific validation
    if media_type == "image":
        return await validate_image(content)
    elif media_type == "video":
        return await validate_video(content)
    elif media_type == "audio":
        return await validate_audio(content)

    return ValidationResult(valid=True)


async def validate_image(content: bytes) -> ValidationResult:
    """Validate image file."""
    try:
        image = Image.open(io.BytesIO(content))
        image.verify()  # Verify integrity
        image = Image.open(io.BytesIO(content))  # Reopen after verify

        # Check for decompression bomb
        if not check_decompression_bomb(image):
            return ValidationResult(
                valid=False,
                error="Image dimensions too large (potential decompression bomb)",
            )

        # Check dimensions
        if image.width > 8192 or image.height > 8192:
            return ValidationResult(
                valid=False,
                error="Image dimensions exceed maximum allowed (8192x8192)",
            )

        return ValidationResult(
            valid=True,
            metadata={"width": image.width, "height": image.height, "format": image.format},
        )
    except Exception as e:
        return ValidationResult(
            valid=False,
            error=f"Invalid image file: {str(e)}",
        )


async def validate_video(content: bytes) -> ValidationResult:
    """Validate video file."""
    # Basic validation - check minimum size
    if len(content) < 100:
        return ValidationResult(
            valid=False,
            error="Video file too small",
        )

    # In production, use ffprobe to validate
    return ValidationResult(valid=True, metadata={})


async def validate_audio(content: bytes) -> ValidationResult:
    """Validate audio file."""
    # Basic validation
    if len(content) < 100:
        return ValidationResult(
            valid=False,
            error="Audio file too small",
        )

    return ValidationResult(valid=True, metadata={})