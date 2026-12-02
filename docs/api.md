# TRUSTPIXEL API Reference

## Base URL

```
Production: https://api.trustpixel.com/api/v1
Development: http://localhost:8000/api/v1
```

## Authentication

All endpoints (except `/health`, `/auth/login`, `/auth/register`) require a Bearer token:

```
Authorization: Bearer <access_token>
```

### Token Refresh

Access tokens expire in 30 minutes. Use the refresh token to obtain a new access token:

```
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "..."
}
```

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error description",
  "error_code": "OPTIONAL_CODE"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `413` - Payload Too Large
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## Endpoints

### Health

#### GET /health
Basic health check.

**Response:**
```json
{
  "status": "healthy",
  "service": "TRUSTPIXEL",
  "version": "0.1.0"
}
```

#### GET /health/ready
Readiness check (database, Redis).

#### GET /health/live
Liveness check.

---

### Authentication

#### POST /auth/register
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "full_name": "John Doe"
}
```

**Response:** `Token`

#### POST /auth/login
Sign in with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:** `Token`

#### POST /auth/logout
Sign out (invalidates refresh token).

**Request:**
```json
{
  "refresh_token": "..."
}
```

#### POST /auth/refresh
Refresh access token.

**Request:**
```json
{
  "refresh_token": "..."
}
```

**Response:** `Token`

#### GET /auth/me
Get current user profile.

**Response:** `UserResponse`

---

### Investigations

#### POST /investigations
Create a new investigation.

**Request:**
```json
{
  "title": "Suspicious Video Analysis",
  "description": "Investigate viral video from social media"
}
```

**Response:** `InvestigationResponse`

#### GET /investigations
List user's investigations with pagination.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10, max: 100)
- `status` (optional: created, processing, completed, failed, cancelled)

**Response:** `InvestigationList`

#### GET /investigations/{investigation_id}
Get investigation details with media and evidence.

**Response:** `InvestigationDetailResponse`

#### PATCH /investigations/{investigation_id}
Update investigation.

**Request:**
```json
{
  "title": "Updated Title",
  "description": "Updated description"
}
```

**Response:** `InvestigationResponse`

#### DELETE /investigations/{investigation_id}
Delete investigation and all associated data.

**Response:** 204 No Content

#### GET /investigations/{investigation_id}/evidence
Get all evidence items for an investigation.

**Response:** `EvidenceListResponse`

---

### Media

#### POST /media/upload
Upload media file for analysis.

**Request:** multipart/form-data
- `file`: Media file (image, video, audio)
- `investigation_id`: UUID

**Response:** `MediaUploadResponse`

**Limits:**
- Max file size: 500 MB
- Max video duration: 1 hour
- Supported formats: JPEG, PNG, WebMP, MP4, MOV, WebM, WAV, MP3, M4A, FLAC

#### GET /media/{media_id}
Get media metadata and analysis jobs.

**Response:** `MediaResponse`

#### GET /media/{media_id}/preview
Get signed preview URL (expires in 1 hour).

**Response:** `MediaPreviewResponse`

#### GET /media/{media_id}/hash
Get SHA-256 fingerprint.

**Response:** `MediaHashResponse`

#### DELETE /media/{media_id}
Delete media and associated analysis.

**Response:** 204 No Content

---

### Analysis

#### POST /analysis/{media_id}/start
Start analysis pipeline for media.

**Request:**
```json
{
  "options": {
    "frame_interval": 1.0,
    "enable_temporal": false
  }
}
```

**Response:** `AnalysisStartResponse`

#### GET /analysis/{job_id}
Get analysis job status.

**Response:** `AnalysisStatusResponse`

**Progress Steps:**
- `validation` - File validation
- `metadata` - Metadata extraction
- `media_analysis` - Detector inference
- `evidence_fusion` - Evidence correlation
- `report` - Report generation

#### GET /analysis/{job_id}/results
Get detector results.

**Response:** `AnalysisResultsResponse`

#### GET /analysis/{job_id}/timeline
Get processing timeline events.

**Response:** `AnalysisTimelineResponse`

#### POST /analysis/{job_id}/retry
Retry failed analysis job.

**Response:** `{ "message": "...", "job_id": "..." }`

---

### Provenance

#### POST /provenance/verify/{media_id}
Verify C2PA credentials for media.

**Response:** `ProvenanceVerifyResponse`

**Validation Statuses:**
- `valid` - Valid C2PA manifest
- `invalid` - Manifest exists but invalid
- `not_found` - No C2PA manifest
- `error` - Verification failed
- `unverified` - Not yet verified

#### GET /provenance/{media_id}
Get provenance record.

**Response:** `ProvenanceRecordResponse`

---

### Evidence Fusion

#### POST /fusion/{investigation_id}
Fuse evidence across all media in investigation.

**Response:** `EvidenceFusionResponse`

**Assessment Outcomes:**
- `verified_provenance` - Valid C2PA credential
- `manipulation_indicators` - Forensic signals detected
- `inconclusive` - Insufficient/contradictory evidence
- `no_credential_found` - No provenance info

---

### Reports

#### POST /reports/{investigation_id}/generate
Generate investigation report.

**Request:**
```json
{
  "format": "pdf",
  "include_raw_data": false
}
```

**Response:** `ReportGenerateResponse`

#### GET /reports/{report_id}
Get report metadata.

**Response:** `ReportResponse`

#### GET /reports/{report_id}/download
Get signed download URL.

**Response:** `ReportDownloadResponse`

#### GET /reports/investigation/{investigation_id}
List all reports for investigation.

**Response:** `ReportResponse[]`

---

### AI Assistant

#### POST /assistant/ask
Ask question about investigation findings.

**Request:**
```json
{
  "question": "What does the synthetic media detection result mean?",
  "investigation_id": "uuid"  // optional
}
```

**Response:** `AssistantAskResponse`

---

### Models

#### GET /models
List registered models.

**Query Parameters:**
- `model_type` (optional)
- `status` (optional)

**Response:** `DetectorListResponse`

#### GET /models/{model_id}
Get model details.

**Response:** `DetectorInfo`

---

## WebSocket (Real-time Updates)

Connect to `wss://api.trustpixel.com/api/v1/ws` with Authorization header.

### Events

**Job Status Update:**
```json
{
  "type": "job_status",
  "job_id": "uuid",
  "status": "processing",
  "progress": 45,
  "current_step": "media_analysis"
}
```

**Detector Completed:**
```json
{
  "type": "detector_completed",
  "job_id": "uuid",
  "detector": "smaug_image_detector",
  "label": "synthetic",
  "confidence": 0.87
}
```

**Evidence Created:**
```json
{
  "type": "evidence_created",
  "investigation_id": "uuid",
  "evidence": { ... }
}
```

**Report Ready:**
```json
{
  "type": "report_ready",
  "report_id": "uuid",
  "download_url": "..."
}
```

---

## Rate Limits

Default limits:
- 100 requests per minute per IP
- Upload endpoints: 10 requests per minute
- Analysis start: 5 requests per minute

Headers:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`

---

## File Upload Security

All uploads validated by:
1. Magic bytes (file signature)
2. MIME type verification
3. File size limits
4. Dimension limits (images)
5. Duration limits (video/audio)
6. Decompression bomb protection

Rejected files return 400 with details.

---

## Pagination

List endpoints support:
- `page` (1-indexed)
- `limit` (max 100)

Response includes:
- `total` - Total items
- `page` - Current page
- `page_size` - Items per page
- `total_pages` - Total pages