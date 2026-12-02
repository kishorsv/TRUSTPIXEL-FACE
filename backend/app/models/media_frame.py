import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Float, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


class MediaFrame(Base):
    __tablename__ = "media_frames"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    media_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("media_assets.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    frame_number: Mapped[int] = mapped_column(nullable=False)
    timestamp_seconds: Mapped[float] = mapped_column(Float, nullable=False)
    storage_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    width: Mapped[int] = mapped_column(nullable=False)
    height: Mapped[int] = mapped_column(nullable=False)
    is_keyframe: Mapped[bool] = mapped_column(default=False, nullable=False)
    metadata: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    media_asset: Mapped["MediaAsset"] = relationship("MediaAsset", back_populates="frames")

    # Indexes
    __table_args__ = (
        Index("idx_media_frames_media_timestamp", "media_id", "timestamp_seconds"),
        Index("idx_media_frames_media_keyframe", "media_id", "is_keyframe"),
    )

    def __repr__(self) -> str:
        return f"<MediaFrame(id={self.id}, media_id={self.media_id}, timestamp={self.timestamp_seconds}s)>"