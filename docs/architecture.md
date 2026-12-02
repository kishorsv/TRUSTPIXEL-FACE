# TRUSTPIXEL Architecture Documentation

## Overview

TRUSTPIXEL is a multimodal digital forensics platform designed to investigate the authenticity, integrity, and provenance of digital media. The system follows a microservices architecture with clear separation between frontend, API gateway, background workers, and AI processing services.

## High-Level Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌────────────────────┐
│   Frontend      │────▶│   API Gateway    │────▶│  Investigation     │
│   (React/Vite)  │     │   (FastAPI)      │     │  Orchestrator      │
└─────────────────┘     └──────────────────┘     └─────────┬──────────┘
                                                            │
                    ┌───────────────────────────────────────┼───────────────┐
                    ▼                                       ▼               ▼
            ┌───────────────┐                       ┌───────────────┐ ┌───────────────┐
            │   Image       │                       │   Video       │ │   Audio       │
            │   Detectors   │                       │   Detectors   │ │   Detectors   │
            └───────────────┘                       └───────────────┘ └───────────────┘
                    │                                       │               │
                    └───────────────────────────────────────┼───────────────┘
                                                            ▼
                                                   ┌───────────────────┐
                                                   │  Evidence Fusion  │
                                                   │  + Gemini AI      │
                                                   └─────────┬─────────┘
                                                             │
                                                             ▼
                                                   ┌───────────────────┐
                                                   │   Report Gen      │
                                                   └───────────────────┘
```

## Components

### Frontend (React + TypeScript + Vite)

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom design system
- **Animations**: Framer Motion
- **State Management**: Zustand + TanStack Query
- **Charts**: Recharts
- **UI Components**: Custom component library

Key pages:
- Landing page with cinematic hero
- Authentication (login/register)
- Command dashboard with real-time stats
- Investigation workspace with drag-and-drop upload
- Media analysis views (image/video/audio)
- Evidence fusion visualization
- Investigation reports

### Backend (FastAPI + Python)

- **Framework**: FastAPI with async SQLAlchemy
- **Database**: PostgreSQL (Supabase) with Row Level Security
- **Authentication**: JWT with refresh tokens
- **File Storage**: Supabase Private Buckets
- **Task Queue**: Celery + Redis
- **API Documentation**: OpenAPI/Swagger

#### API Modules

1. **Authentication** (`/api/v1/auth`)
   - Register, login, logout, token refresh
   - JWT-based with Supabase integration ready

2. **Investigations** (`/api/v1/investigations`)
   - CRUD operations for investigation cases
   - Evidence listing and retrieval

3. **Media** (`/api/v1/media`)
   - Secure file upload with validation
   - SHA-256 fingerprinting
   - Private storage with signed URLs

4. **Analysis** (`/api/v1/analysis`)
   - Job management (start, status, results, retry)
   - Timeline of processing events

5. **Provenance** (`/api/v1/provenance`)
   - C2PA credential verification

6. **Evidence Fusion** (`/api/v1/fusion`)
   - Cross-media evidence correlation
   - Overall assessment generation

7. **Reports** (`/api/v1/reports`)
   - PDF/JSON/HTML report generation
   - Download with signed URLs

8. **AI Assistant** (`/api/v1/assistant`)
   - Natural language queries about findings
   - Structured investigation summaries

### Workers (Celery)

Background processing for heavy operations:
- Media analysis pipelines (image/video/audio)
- Frame extraction from video
- Audio processing
- Report generation
- Model inference

Queues:
- `analysis` - Media processing jobs
- `reports` - Report generation
- `default` - Miscellaneous tasks

### AI/ML Pipeline

#### Image Analysis
- **Smaug AI Image Detector**: Synthetic image classification
- **Error Level Analysis (ELA)**: JPEG compression artifacts
- **EXIF Analysis**: Metadata inconsistency detection
- **Pixel Anomaly Detection**: (Planned)

#### Video Analysis
- **Frame Extraction**: FFmpeg-based sampling
- **Per-Frame Image Analysis**: Reuse image detectors
- **Temporal Consistency**: PyTorch temporal model (planned)
- **A/V Sync Analysis**: Cross-correlation (planned)
- **Scene Transition Detection**: (Planned)

#### Audio Analysis
- **Spectrogram Generation**: Librosa STFT
- **Synthetic Speech Detection**: Wav2Vec2/XLS-R (Tamarillo Voice Deepfake Guard)
- **Splicing Detection**: Spectral flux analysis (planned)
- **Transcription**: Whisper (content only, not authenticity)

#### Evidence Fusion
- Normalize detector outputs
- Correlate evidence across modalities
- Identify contradictory findings
- Generate overall assessment
- Four outcomes: Verified Provenance, Manipulation Indicators, Inconclusive, No Credential

#### AI Orchestration (Gemini)
- Structured investigation summaries
- Evidence explanation
- Natural language Q&A
- Report generation assistance
- Never invents or overrides detector results

### Database Schema

Key tables:
- `profiles` - User accounts
- `investigations` - Investigation cases
- `media_assets` - Uploaded media with SHA-256
- `analysis_jobs` - Background job tracking
- `detector_results` - Raw model outputs
- `evidence_items` - Fused evidence
- `media_frames` - Video frame references
- `provenance_records` - C2PA verification results
- `reports` - Generated reports
- `audit_logs` - Security audit trail
- `model_registry` - Model version tracking

### Security

- **Row Level Security**: All user data isolated via PostgreSQL RLS
- **File Validation**: Magic bytes, not extensions
- **SHA-256 Fingerprinting**: Every upload
- **Private Storage**: No public URLs
- **Signed URLs**: Time-limited access
- **Rate Limiting**: Per-endpoint limits
- **Audit Logging**: All investigation actions
- **Secrets Management**: Environment variables only

### Deployment

#### Development
- Docker Compose with PostgreSQL, Redis, Backend, Worker, Frontend
- Hot reload for all services

#### Production
- **Frontend**: Vercel
- **API/Workers**: Cloud (AWS/GCP/Azure) with GPU for ML
- **Database**: Supabase PostgreSQL
- **Storage**: Supabase Private Buckets
- **Queue**: Redis (managed)
- **Monitoring**: Sentry + Prometheus

## Data Flow

### Upload to Investigation

1. User creates investigation
2. User uploads media file
3. Backend validates file (magic bytes, size, type)
4. Calculates SHA-256 hash
5. Stores original in private bucket
6. Creates MediaAsset record
7. Creates AnalysisJob (queued)
8. Returns media_id and investigation_id

### Analysis Pipeline

1. Worker picks up job
2. Updates status to PROCESSING
3. Downloads media from storage
4. Runs type-specific detectors:
   - Image: AI detector, ELA, EXIF
   - Video: Frame extraction, per-frame, temporal, sync
   - Audio: Spectrogram, synthetic speech, splicing
5. Saves DetectorResult records
6. Runs provenance verification (C2PA)
7. Updates job to COMPLETED

### Evidence Fusion

1. User triggers fusion (or auto on completion)
2. Gathers all detector results and provenance
3. Normalizes scores and identifies contradictions
4. Creates EvidenceItem records
5. Determines overall assessment
6. Generates recommendations

### Report Generation

1. User requests report
2. Gathers all investigation data
3. Builds structured content
4. Generates PDF/JSON/HTML
5. Stores in reports bucket
6. Returns signed download URL

## Configuration

Environment variables (see `.env.example`):
- Database, Redis, Supabase credentials
- AI API keys (Gemini, Hugging Face)
- Upload limits, rate limits
- Feature flags
- Storage bucket names

## Monitoring

- **Sentry**: Error tracking
- **Structured Logging**: JSON logs with request IDs
- **Health Checks**: `/health`, `/health/ready`, `/health/live`
- **Prometheus Metrics**: (Planned)

## Future Enhancements

1. Real-time WebSocket updates
2. Advanced temporal video models
3. Cross-media comparison (image vs video frame)
4. Batch processing API
5. Model evaluation dashboard
6. Collaborative investigations
7. API key management for integrations