import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, BigInteger, Enum as SQLEnum, ForeignKey, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


class MediaType(str):
    IMAGE = "image"
    VIDEO = "video"
    AUDIO = "audio"


class MediaAsset(Base):
    __tablename__ = "media_assets"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    investigation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("investigations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    media_type: Mapped[str] = mapped_column(
        SQLEnum(MediaType, name="media_type"),
        nullable=False,
    )
    original_filename: Mapped[str | None] = mapped_column(String(500), nullable=True)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_size: Mapped[int] = mapped_column(BigInteger, nullable=False)
    sha256: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    storage_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    width: Mapped[int | None] = mapped_column(nullable=True)
    height: Mapped[int | None] = mapped_column(nullable=True)
    duration_seconds: Mapped[float | None] = mapped_column(nullable=True)
    metadata: Mapped[dict] = mapped_column(default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    investigation: Mapped["Investigation"] = relationship("Investigation", back_populates="media_assets")
    analysis_jobs: Mapped[list["AnalysisJob"]] = relationship(
        "AnalysisJob",
        back_populates="media_asset",
        cascade="all, delete-orphan",
    )
    frames: Mapped[list["MediaFrame"]] = relationship(
        "MediaFrame",
        back_populates="media_asset",
        cascade="all, delete-orphan",
    )
    provenance_records: Mapped[list["ProvenanceRecord"]] = relationship(
        "ProvenanceRecord",
        back_populates="media_asset",
        cascade="all, delete-orphan",
    )
    evidence_items: Mapped[list["EvidenceItem"]] = relationship(
        "EvidenceItem",
        back_populates="media_asset",
        cascade="all, delete-orphan",
    )

    # Indexes and Constraints
    __table_args__ = (
        Index("idx_media_assets_investigation_type", "investigation_id", "media_type"),
        UniqueConstraint("sha256", name="uq_media_assets_sha256"),
    )

    def __repr__(self) -> str:
        return f"<MediaAsset(id={self.id}, type={self.media_type}, filename={self.original_filename})>"