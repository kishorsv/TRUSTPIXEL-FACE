import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Float, Enum as SQLEnum, Index, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.database.session import Base


class ModelType(str):
    IMAGE_DETECTOR = "image_detector"
    VIDEO_TEMPORAL = "video_temporal"
    AUDIO_DETECTOR = "audio_detector"
    TRANSCRIPTION = "transcription"
    FACE_DETECTION = "face_detection"
    OTHER = "other"


class ModelStatus(str):
    ACTIVE = "active"
    DEPRECATED = "deprecated"
    TESTING = "testing"
    ARCHIVED = "archived"


class ModelRegistry(Base):
    __tablename__ = "model_registry"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    display_name: Mapped[str] = mapped_column(String(200), nullable=False)
    model_type: Mapped[str] = mapped_column(
        SQLEnum(ModelType, name="model_type"),
        nullable=False,
    )
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    source: Mapped[str] = mapped_column(String(200), nullable=False)  # huggingface, local, api
    source_identifier: Mapped[str] = mapped_column(String(500), nullable=False)  # model ID, path, or API endpoint
    license: Mapped[str | None] = mapped_column(String(100), nullable=True)
    status: Mapped[str] = mapped_column(
        SQLEnum(ModelStatus, name="model_status"),
        default=ModelStatus.TESTING,
        nullable=False,
    )
    config: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    metrics: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    input_spec: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    output_spec: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    deployed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    deprecated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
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

    # Indexes
    __table_args__ = (
        Index("idx_model_registry_type_status", "model_type", "status"),
        Index("idx_model_registry_name_version", "name", "version"),
    )

    def __repr__(self) -> str:
        return f"<ModelRegistry(name={self.name}, version={self.version}, type={self.model_type})>"