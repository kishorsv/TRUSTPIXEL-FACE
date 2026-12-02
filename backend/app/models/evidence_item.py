import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Enum as SQLEnum, ForeignKey, Index, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


class EvidenceCategory(str):
    PIXEL = "pixel"
    MODEL = "model"
    METADATA = "metadata"
    PROVENANCE = "provenance"
    TEMPORAL = "temporal"
    AUDIO = "audio"
    SYNCHRONIZATION = "synchronization"
    CROSS_MEDIA = "cross_media"


class EvidenceSeverity(str):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"


class EvidenceItem(Base):
    __tablename__ = "evidence_items"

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
    media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("media_assets.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category: Mapped[str] = mapped_column(
        SQLEnum(EvidenceCategory, name="evidence_category"),
        nullable=False,
    )
    severity: Mapped[str] = mapped_column(
        SQLEnum(EvidenceSeverity, name="evidence_severity"),
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_data: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    detector_result_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("detector_results.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    investigation: Mapped["Investigation"] = relationship("Investigation", back_populates="evidence_items")
    media_asset: Mapped["MediaAsset"] = relationship("MediaAsset", back_populates="evidence_items")

    # Indexes
    __table_args__ = (
        Index("idx_evidence_items_investigation_category", "investigation_id", "category"),
        Index("idx_evidence_items_severity", "severity"),
    )

    def __repr__(self) -> str:
        return f"<EvidenceItem(id={self.id}, category={self.category}, severity={self.severity})>"