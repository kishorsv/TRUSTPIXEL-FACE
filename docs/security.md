# TRUSTPIXEL Security Documentation

## Security Principles

TRUSTPIXEL handles potentially sensitive media and personal information. Security is built into every layer of the platform.

### Core Principles

1. **Defense in Depth** - Multiple security layers
2. **Least Privilege** - Minimum necessary permissions
3. **Zero Trust** - Verify every request
4. **Audit Everything** - Complete trail of all actions
5. **Data Minimization** - Only collect what's needed
6. **Secure by Default** - Safe configurations out of the box

---

## Authentication & Authorization

### JWT Tokens

- **Access Token**: 30 minutes, HS256
- **Refresh Token**: 7 days, HS256
- **Storage**: HttpOnly cookies (production) or localStorage (dev)
- **Rotation**: Refresh token rotated on each use

### Password Security

- **Hashing**: bcrypt with cost factor 12
- **Requirements**: Min 8 chars, complexity encouraged
- **Breach Check**: (Planned) HaveIBeenPwned integration

### Row Level Security (PostgreSQL)

All user data protected by RLS policies:

```sql
-- Example: Users only see their own investigations
CREATE POLICY investigations_select_own ON investigations
    FOR SELECT USING (auth.uid() = user_id);
```

Tables with RLS:
- `profiles` - Own profile only
- `investigations` - Own investigations only
- `media_assets` - Own investigation media only
- `analysis_jobs` - Own media jobs only
- `detector_results` - Own job results only
- `evidence_items` - Own investigation evidence only
- `media_frames` - Own media frames only
- `provenance_records` - Own media provenance only
- `reports` - Own investigation reports only
- `audit_logs` - Own logs + investigation logs
- `model_registry` - Read all, admin write

---

## File Upload Security

### Validation Pipeline

1. **Size Check** - Before processing (500 MB default)
2. **Magic Bytes** - File signature verification
3. **MIME Type** - Cross-reference with magic bytes
3. **Extension** - Allowed list only
4. **Content Validation** - Type-specific checks
5. **Decompression Bomb** - Pixel limit for images

### Allowed Types

| Type | MIME Types | Extensions | Max Size |
|------|------------|------------|----------|
| Image | image/jpeg, image/png, image/webp | .jpg, .jpeg, .png, .webp | 50 MB |
| Video | video/mp4, video/quicktime, video/webm | .mp4, .mov, .webm | 500 MB |
| Audio | audio/wav, audio/mpeg, audio/mp4, audio/flac | .wav, .mp3, .m4a, .flac | 100 MB |

### Magic Byte Signatures

```
JPEG:  FF D8 FF
PNG:   89 50 4E 47 0D 0A 1A 0A
WEBP:  52 49 46 46 ?? ?? ?? ?? 57 45 42 50
MP4:   00 00 00 18 66 74 79 70 6D 70 34
MOV:   00 00 00 14 66 74 79 70 71 74
WEBM:  1A 45 DF A3
WAV:   52 49 46 46 ?? ?? ?? ?? 57 41 56 45
MP3:   FF FB / FF F3 / FF F2 / 49 44 33
M4A:   00 00 00 18 66 74 79 70 4D 34 41
FLAC:  66 4C 61 43
```

### Processing Safety

- **Isolated Workers**: Separate containers
- **Resource Limits**: CPU, memory, time
- **Temp Directories**: Unique per job, auto-cleanup
- **No Execution**: Never execute uploaded files
- **Quarantine**: Suspicious files isolated

---

## Storage Security

### Supabase Private Buckets

- **Evidence Bucket**: Original media, frames
- **Temp Bucket**: Processing intermediates
- **Reports Bucket**: Generated reports

### Access Control

- **No Public URLs**: All access via signed URLs
- **Signed URL Expiry**: 1 hour (configurable)
- **Bucket Policies**: Authenticated users only
- **Path Structure**: `{investigation_id}/{hash_prefix}/{uuid}`

### Data Integrity

- **SHA-256**: Calculated on upload, stored in DB
- **Verification**: Re-calculated before export
- **Immutable Originals**: Never overwrite uploaded files

---

## API Security

### Rate Limiting

- **Default**: 100 req/min per IP
- **Auth**: 10 req/min (login/register)
- **Upload**: 10 req/min
- **Analysis**: 5 req/min
- **Headers**: `X-RateLimit-*`

### CORS

- **Origins**: Configurable allowlist
- **Credentials**: Allowed
- **Methods**: GET, POST, PATCH, DELETE, OPTIONS
- **Headers**: Authorization, Content-Type, X-Request-ID

### Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: [strict policy]
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### Input Validation

- **Pydantic Models**: All request/response validation
- **SQL Injection**: SQLAlchemy ORM (parameterized queries)
- **XSS**: Output encoding, CSP
- **Path Traversal**: Generated storage names only

---

## Encryption

### At Rest

- **Database**: Supabase managed encryption (AES-256)
- **Storage**: Supabase managed encryption (AES-256)
- **Secrets**: Environment variables only

### In Transit

- **TLS 1.3**: All external connections
- **Internal**: mTLS (planned for production)
- **Database**: SSL required

### Keys

- **JWT Secret**: 256-bit random, rotated quarterly
- **Supabase Keys**: Managed by Supabase
- **API Keys**: Never logged, env vars only

---

## Audit Logging

All investigation actions logged:

| Action | Resource | Details |
|--------|----------|---------|
| `investigation.created` | investigation | title, id |
| `investigation.deleted` | investigation | id |
| `media.uploaded` | media_asset | filename, sha256, size |
| `media.deleted` | media_asset | id, sha256 |
| `analysis.started` | analysis_job | media_id, pipeline_version |
| `analysis.completed` | analysis_job | job_id, duration |
| `analysis.failed` | analysis_job | job_id, error |
| `evidence.fused` | investigation | evidence_count |
| `report.generated` | report | format, size |
| `report.downloaded` | report | id |
| `provenance.verified` | provenance_record | status |
| `user.login` | profile | ip, user_agent |
| `user.logout` | profile | ip |

### Log Structure

```json
{
  "timestamp": "2026-12-02T10:30:00Z",
  "request_id": "uuid",
  "user_id": "uuid",
  "investigation_id": "uuid",
  "action": "media.uploaded",
  "resource_type": "media_asset",
  "resource_id": "uuid",
  "details": {
    "filename": "video.mp4",
    "sha256": "a7f3...",
    "size": 10485760
  },
  "ip_address": "192.168.1.1",
  "user_agent": "Mozilla/5.0..."
}
```

---

## Secrets Management

### Development

- `.env` file (gitignored)
- `.env.example` template

### Production

- **Vercel**: Environment variables
- **Cloud**: Secret manager (AWS Secrets Manager, GCP Secret Manager, Azure Key Vault)
- **Supabase**: Dashboard settings
- **Rotation**: Quarterly for JWT secret

### Never Commit

- API keys
- Database passwords
- JWT secrets
- Private keys
- Certificates

---

## Vulnerability Management

### Dependencies

- **Dependabot**: Automated PRs for updates
- **pip-audit**: Python vulnerability scanning
- **npm audit**: Node.js vulnerability scanning
- **Schedule**: Weekly scans

### Container Security

- **Base Images**: Official, minimal (slim/alpine)
- **Non-root User**: All containers run as non-root
- **Read-only Root FS**: Where possible
- **Capabilities**: Dropped unnecessary capabilities

### Penetration Testing

- **Annual**: Third-party pen test
- **Continuous**: Bug bounty program (planned)
- **Internal**: Quarterly security reviews

---

## Incident Response

### Classification

| Severity | Response Time | Examples |
|----------|---------------|----------|
| Critical | 1 hour | Data breach, RCE |
| High | 4 hours | Auth bypass, SQLi |
| Medium | 24 hours | XSS, info disclosure |
| Low | 72 hours | Minor config issues |

### Playbook

1. **Detect** - Monitoring alerts, user reports
2. **Triage** - Assess severity, impact
3. **Contain** - Isolate affected systems
4. **Eradicate** - Remove threat, patch vuln
5. **Recover** - Restore service, verify
6. **Learn** - Postmortem, improve

### Contacts

- **Security Email**: security@trustpixel.com
- **PGP Key**: (Available on website)
- **Bug Bounty**: (Planned)

---

## Compliance

### Data Protection

- **GDPR**: Right to access, rectify, erase, port
- **CCPA**: California privacy rights
- **Data Retention**: Configurable (default 90 days)
- **Deletion**: Cascade delete with audit trail

### Standards

- **OWASP Top 10**: Addressed
- **NIST CSF**: Aligned
- **ISO 27001**: (Planned certification)

### Certifications

- **SOC 2 Type II**: (Planned)
- **FedRAMP**: (Not applicable)

---

## Secure Development

### Code Review

- **Required**: All PRs need approval
- **Security Checklist**: Included in PR template
- **Static Analysis**: Bandit, Semgrep in CI

### Testing

- **Unit Tests**: >80% coverage target
- **Integration Tests**: API, database
- **Security Tests**: Auth, upload, RLS
- **Fuzzing**: (Planned) Input fuzzing

### Dependencies

- **Pin Versions**: Exact versions in requirements
- **Hash Verification**: `--require-hashes`
- **License Check**: Only permissive licenses
- **Supply Chain**: (Planned) Sigstore/SBOM

---

## Network Security

### Development

- **Localhost Only**: Services bind to 127.0.0.1
- **Docker Network**: Isolated compose network
- **No External Access**: Unless explicitly configured

### Production

- **VPC**: Private subnets for all services
- **Load Balancer**: TLS termination, WAF
- **Database**: Private subnet, no internet
- **Workers**: Private subnet, job queue only
- **Egress**: Restricted (allowlist for AI APIs)

### Monitoring

- **Failed Logins**: Alert on brute force
- **Unusual Access**: Geo/IP anomalies
- **Large Downloads**: Data exfiltration detection
- **Error Rates**: Service health

---

## Backup & Recovery

### Database

- **Automated**: Daily snapshots (Supabase)
- **Point-in-Time**: 7-day retention
- **Cross-Region**: (Planned) Replica

### Storage

- **Versioning**: Enabled on buckets
- **Lifecycle**: Old versions auto-expire
- **Replication**: (Planned) Cross-region

### Disaster Recovery

- **RPO**: 24 hours (database), 1 hour (storage)
- **RTO**: 4 hours
- **Runbook**: Documented procedures
- **Drills**: Quarterly (planned)