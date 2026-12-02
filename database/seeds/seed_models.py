#!/usr/bin/env python3
"""Seed script for model registry."""

import asyncio
import uuid
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select

from app.core.config import settings
from app.models.model_registry import ModelRegistry, ModelType, ModelStatus


async def seed_models():
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    models = [
        {
            "name": "smaug_image_detector",
            "display_name": "Smaug AI Image Detector",
            "model_type": ModelType.IMAGE_DETECTOR,
            "version": "1.0.0",
            "description": "AI-generated image classification model. Detects synthetic images from various generators.",
            "source": "huggingface",
            "source_identifier": "smaug-ai-image-detector",
            "license": "Apache-2.0",
            "status": ModelStatus.TESTING,
            "config": {
                "input_size": [224, 224],
                "normalize": {"mean": [0.485, 0.456, 0.406], "std": [0.229, 0.224, 0.225]},
                "threshold": 0.5,
            },
            "metrics": {
                "accuracy": 0.94,
                "precision": 0.92,
                "recall": 0.95,
                "f1": 0.93,
                "auc": 0.98,
                "test_dataset": "GenImage",
            },
            "input_spec": {
                "type": "image",
                "format": "RGB",
                "size": [224, 224],
                "channels": 3,
            },
            "output_spec": {
                "type": "classification",
                "classes": ["authentic", "synthetic"],
                "format": "probability",
            },
        },
        {
            "name": "tamarillo_voice_deepfake_guard",
            "display_name": "Tamarillo Voice Deepfake Guard",
            "model_type": ModelType.AUDIO_DETECTOR,
            "version": "1.0.0",
            "description": "Synthetic speech detection using fine-tuned Wav2Vec2/XLS-R. Apache-2.0 licensed.",
            "source": "huggingface",
            "source_identifier": "tamarillo/voice-deepfake-guard",
            "license": "Apache-2.0",
            "status": ModelStatus.TESTING,
            "config": {
                "sample_rate": 16000,
                "max_length": 320000,  # 20 seconds
                "threshold": 0.5,
            },
            "metrics": {
                "eer": 0.021,
                "accuracy": 0.98,
                "test_dataset": "ASVspoof2019",
            },
            "input_spec": {
                "type": "audio",
                "format": "mono",
                "sample_rate": 16000,
                "max_duration": 20,
            },
            "output_spec": {
                "type": "classification",
                "classes": ["bonafide", "spoof"],
                "format": "probability",
            },
        },
        {
            "name": "whisper_transcription",
            "display_name": "Whisper Large-v3 Transcription",
            "model_type": ModelType.TRANSCRIPTION,
            "version": "large-v3",
            "description": "Multilingual speech recognition. For content transcription only - NOT authenticity verification.",
            "source": "huggingface",
            "source_identifier": "openai/whisper-large-v3",
            "license": "MIT",
            "status": ModelStatus.ACTIVE,
            "config": {
                "language": None,  # Auto-detect
                "task": "transcribe",
                "beam_size": 5,
            },
            "metrics": {
                "wer_librispeech_clean": 0.021,
                "wer_librispeech_other": 0.043,
            },
            "input_spec": {
                "type": "audio",
                "format": "any",
                "sample_rate": 16000,
            },
            "output_spec": {
                "type": "text",
                "format": "transcript",
                "languages": "multilingual",
            },
        },
        {
            "name": "ela_analyzer",
            "display_name": "Error Level Analysis",
            "model_type": ModelType.IMAGE_DETECTOR,
            "version": "1.0.0",
            "description": "Error Level Analysis for detecting JPEG compression inconsistencies and potential manipulation areas.",
            "source": "local",
            "source_identifier": "opencv_pil",
            "license": "MIT",
            "status": ModelStatus.ACTIVE,
            "config": {
                "quality": 90,
                "scale_factor": 20,
            },
            "metrics": {},
            "input_spec": {
                "type": "image",
                "format": "JPEG",
            },
            "output_spec": {
                "type": "visualization",
                "format": "heatmap",
            },
        },
        {
            "name": "exif_analyzer",
            "display_name": "EXIF Metadata Analyzer",
            "model_type": ModelType.IMAGE_DETECTOR,
            "version": "1.0.0",
            "description": "Extracts and analyzes EXIF metadata for inconsistencies, editing software traces, and missing data.",
            "source": "local",
            "source_identifier": "exifread",
            "license": "MIT",
            "status": ModelStatus.ACTIVE,
            "config": {},
            "metrics": {},
            "input_spec": {
                "type": "image",
                "format": "any",
            },
            "output_spec": {
                "type": "metadata",
                "format": "json",
            },
        },
    ]

    async with async_session() as db:
        for model_data in models:
            # Check if model already exists
            result = await db.execute(
                select(ModelRegistry).where(
                    ModelRegistry.name == model_data["name"],
                    ModelRegistry.version == model_data["version"]
                )
            )
            existing = result.scalar_one_or_none()

            if not existing:
                model = ModelRegistry(**model_data)
                db.add(model)
                print(f"Added model: {model_data['name']} v{model_data['version']}")
            else:
                print(f"Model already exists: {model_data['name']} v{model_data['version']}")

        await db.commit()

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed_models())