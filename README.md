# TRUSTPIXEL

**Multimodal Digital Forensics & Media Authenticity Intelligence**

International hackathon prototype — AI + Cybersecurity

> **Tagline:** Don't Just See It. Verify It.

## Mission

Help people and organizations investigate the authenticity, integrity, and provenance of digital media through multimodal forensic analysis, evidence preservation, and explainable AI.

## Three Investigation Engines

| Engine | Capabilities |
|--------|--------------|
| **IMAGE** | Pixel manipulation analysis, ELA, AI-generated detection, EXIF forensics, C2PA provenance |
| **VIDEO** | Frame sampling, temporal inconsistency, A/V sync, face-region analysis, scene transitions |
| **AUDIO** | Spectrogram analysis, synthetic speech detection, splicing detection, transcription |

## Core Principle

> TRUSTPIXEL must never claim that a piece of media is authentic simply because a detector failed to find manipulation.

Every investigation distinguishes:
- Evidence of manipulation
- Evidence of synthetic generation
- Evidence of provenance
- Inconclusive findings
- Technical limitations

## Signature Innovation: Evidence Fusion Engine

Instead of a single percentage score, TRUSTPIXEL constructs an **evidence graph** across channels:
- Pixel evidence
- Model evidence
- Metadata evidence
- Provenance evidence
- Temporal evidence
- Audio evidence
- Synchronization evidence

Four possible outcomes:
1. **Verified Provenance** — Valid cryptographic credential
2. **Manipulation Indicators** — Forensic signals warrant investigation
3. **Inconclusive** — Insufficient, weak, or contradictory evidence
4. **No Credential Found** — Unknown provenance

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + TypeScript + Vite + Tailwind CSS + Framer Motion |
| Backend | FastAPI + SQLAlchemy + Pydantic + Celery + Redis |
| Database | Supabase PostgreSQL + Row Level Security |
| Storage | Supabase Private Buckets |
| AI/ML | PyTorch + OpenCV + FFmpeg + librosa + Transformers |
| AI Orchestration | Gemini API (Google AI Studio) |
| Provenance | C2PA / c2patool |
| Deployment | Vercel (frontend) + Cloud (backend/workers) |

## Project Structure

```
TRUSTPIXEL/
├── frontend/                 # React + TypeScript + Vite
│   ├── public/
│   └── src/
│       ├── components/       # Shared UI components
│       ├── pages/            # Route-level pages
│       ├── features/         # Feature modules
│       │   ├── dashboard/
│       │   ├── image-forensics/
│       │   ├── video-forensics/
│       │   ├── audio-forensics/
│       │   ├── evidence/
│       │   └── reports/
│       ├── hooks/            # Custom React hooks
│       ├── services/         # API clients, utilities
│       ├── store/            # State management
│       └── styles/           # Global styles, Tailwind
├── backend/                  # FastAPI + Python
│   ├── app/
│   │   ├── api/              # REST endpoints
│   │   ├── core/             # Config, security, auth
│   │   ├── database/         # DB session, migrations
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic request/response
│   │   ├── services/         # Business logic
│   │   ├── workers/          # Celery tasks
│   │   ├── detectors/        # AI detector integrations
│   │   │   ├── image/
│   │   │   ├── video/
│   │   │   └── audio/
│   │   ├── fusion/           # Evidence fusion engine
│   │   ├── provenance/       # C2PA verification
│   │   └── reports/          # Report generation
│   └── tests/
├── ai-studio/                # Google AI Studio prompt engineering
│   ├── prompts/
│   ├── schemas/
│   └── evaluations/
├── database/                 # SQL migrations, RLS policies
│   ├── migrations/
│   ├── policies/
│   └── seeds/
├── infrastructure/           # Docker, deployment configs
│   ├── docker/
│   └── deployment/
└── docs/                     # Architecture, API, security docs
```

## Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL (via Supabase)
- Redis
- FFmpeg

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # Configure environment variables
uvicorn app.main:app --reload
```

### Workers
```bash
cd backend
celery -A app.workers.celery_app worker --loglevel=info
```

## Environment Variables

See `.env.example` for all required variables.

Key variables:
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`
- `DATABASE_URL`
- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `REDIS_URL`
- `MAX_UPLOAD_SIZE_MB`, `MAX_VIDEO_DURATION_SECONDS`

## Development Phases

1. **Phase 1** — Project Foundation (2 days)
2. **Phase 2** — Premium Frontend (3 days)
3. **Phase 3** — Secure Media Ingestion (3 days)
4. **Phase 4** — Image Intelligence (3 days)
5. **Phase 5** — Video & Audio Intelligence (4 days)
6. **Phase 6** — Evidence Fusion & Gemini (2 days)
7. **Phase 7** — Security & Testing (2 days)
8. **Phase 8** — Deployment & Demo (1 day)

## Security

- All uploads validated via magic bytes, not extensions
- SHA-256 fingerprinting on every asset
- Private storage with signed URLs
- Row Level Security on all user data
- Rate limiting on all endpoints
- Isolated worker containers for media processing
- Audit logging for all investigation actions

## License

Proprietary — International hackathon prototype.

---

**elitedigitalforensics.com** | **TRUSTPIXEL** — Don't Just See It. Verify It.
kishor sv
