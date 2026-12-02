import os
import uuid
from typing import Optional, BinaryIO
from supabase import create_client, Client
from app.core.config import settings


class StorageService:
    def __init__(self):
        self.client: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

    async def upload(
        self,
        content: bytes,
        bucket: str,
        path: str,
        content_type: Optional[str] = None,
    ) -> str:
        """Upload file to Supabase storage."""
        # Ensure unique filename
        file_id = uuid.uuid4().hex[:12]
        filename = f"{path}/{file_id}"

        # Upload to Supabase
        try:
            result = self.client.storage.from_(bucket).upload(
                path=filename,
                file=content,
                file_options={"content-type": content_type} if content_type else None,
            )
            if hasattr(result, 'error') and result.error:
                raise Exception(f"Upload failed: {result.error}")
            return filename
        except Exception as e:
            raise Exception(f"Storage upload failed: {str(e)}")

    async def download(self, bucket: str, path: str) -> bytes:
        """Download file from Supabase storage."""
        try:
            result = self.client.storage.from_(bucket).download(path)
            return result
        except Exception as e:
            raise Exception(f"Storage download failed: {str(e)}")

    async def delete(self, bucket: str, path: str) -> bool:
        """Delete file from Supabase storage."""
        try:
            result = self.client.storage.from_(bucket).remove([path])
            return True
        except Exception:
            return False

    async def get_signed_url(
        self,
        bucket: str,
        path: str,
        expires_in: int = 3600,
    ) -> str:
        """Generate signed URL for private file access."""
        try:
            result = self.client.storage.from_(bucket).create_signed_url(path, expires_in)
            if hasattr(result, 'error') and result.error:
                raise Exception(f"Signed URL failed: {result.error}")
            return result.get("signedURL", "")
        except Exception as e:
            raise Exception(f"Signed URL generation failed: {str(e)}")

    async def list_files(self, bucket: str, path: str = "") -> list:
        """List files in bucket."""
        try:
            result = self.client.storage.from_(bucket).list(path)
            return result or []
        except Exception:
            return []


storage_service = StorageService()