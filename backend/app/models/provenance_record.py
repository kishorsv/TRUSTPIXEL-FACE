import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Enum as SQLEnum, ForeignKey, Index, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


class ProvenanceStatus(str):
    VALID = "valid"
    INVALID = "invalid"
    NOT_FOUND = "not_found"
    ERROR = "error"
    UNVERIFIED = "unverified"


class ProvenanceRecord(Base):
    __tablename__ = "provenance_records"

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
    validation_status: Mapped[str] = mapped_column(
        SQLEnum(ProvenanceStatus, name="provenance_status"),
        default=ProvenanceStatus.UNVERIFIED,
        nullable=False,
    )
    manifest_data: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    trust_anchors: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    validation_errors: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    c2pa_version: Mapped[str | None] = mapped_column(String(50), nullable=True)
    claim_generator: Mapped[str | None] = mapped_column(String(200), nullable=True)
    claim_signature: Mapped[str | None] = mapped_column(Text, nullable=True)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    media_asset: Mapped["MediaAsset"] = relationship("MediaAsset", back_populates="provenance_records")

    # Indexes
    __table_args__ = (
        Index("idx_provenance_records_media_status", "media_id", "validation_status"),
    )

    def __repr__(self) -> str:
        return f"<ProvenanceRecord(id={self.id}, media_id={self.media_id}, status={self.validation_status})>"