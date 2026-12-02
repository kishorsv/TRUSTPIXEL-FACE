"""Initial schema

Revision ID: 001
Revises: 
Create Date: 2026-12-02 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create enums
    user_role = postgresql.ENUM('admin', 'investigator', 'analyst', 'viewer', name='user_role', create_type=True)
    user_role.create(op.get_bind())

    investigation_status = postgresql.ENUM('created', 'processing', 'completed', 'failed', 'cancelled', name='investigation_status', create_type=True)
    investigation_status.create(op.get_bind())

    media_type = postgresql.ENUM('image', 'video', 'audio', name='media_type', create_type=True)
    media_type.create(op.get_bind())

    job_status = postgresql.ENUM('queued', 'processing', 'completed', 'failed', 'cancelled', 'retrying', name='job_status', create_type=True)
    job_status.create(op.get_bind())

    evidence_category = postgresql.ENUM('pixel', 'model', 'metadata', 'provenance', 'temporal', 'audio', 'synchronization', 'cross_media', name='evidence_category', create_type=True)
    evidence_category.create(op.get_bind())

    evidence_severity = postgresql.ENUM('critical', 'high', 'medium', 'low', 'info', name='evidence_severity', create_type=True)
    evidence_severity.create(op.get_bind())

    provenance_status = postgresql.ENUM('valid', 'invalid', 'not_found', 'error', 'unverified', name='provenance_status', create_type=True)
    provenance_status.create(op.get_bind())

    report_status = postgresql.ENUM('generating', 'completed', 'failed', name='report_status', create_type=True)
    report_status.create(op.get_bind())

    report_format = postgresql.ENUM('pdf', 'json', 'html', name='report_format', create_type=True)
    report_format.create(op.get_bind())

    model_type = postgresql.ENUM('image_detector', 'video_temporal', 'audio_detector', 'transcription', 'face_detection', 'other', name='model_type', create_type=True)
    model_type.create(op.get_bind())

    model_status = postgresql.ENUM('active', 'deprecated', 'testing', 'archived', name='model_status', create_type=True)
    model_status.create(op.get_bind())

    # Create tables
    op.create_table(
        'profiles',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('email', sa.String(255), unique=True, nullable=False, index=True),
        sa.Column('hashed_password', sa.String(255), nullable=False),
        sa.Column('full_name', sa.String(255), nullable=True),
        sa.Column('role', user_role, default='investigator', nullable=False),
        sa.Column('avatar_url', sa.String(500), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True, nullable=False),
        sa.Column('is_superuser', sa.Boolean(), default=False, nullable=False),
        sa.Column('last_login', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'investigations',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('profiles.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('description', sa.String(5000), nullable=True),
        sa.Column('status', investigation_status, default='created', nullable=False, index=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        'media_assets',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('investigation_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('investigations.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('media_type', media_type, nullable=False),
        sa.Column('original_filename', sa.String(500), nullable=True),
        sa.Column('mime_type', sa.String(100), nullable=False),
        sa.Column('file_size', sa.BigInteger(), nullable=False),
        sa.Column('sha256', sa.String(64), nullable=False, index=True),
        sa.Column('storage_path', sa.String(1000), nullable=False),
        sa.Column('width', sa.Integer(), nullable=True),
        sa.Column('height', sa.Integer(), nullable=True),
        sa.Column('duration_seconds', sa.Float(), nullable=True),
        sa.Column('metadata', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'analysis_jobs',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('media_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('media_assets.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('status', job_status, default='queued', nullable=False, index=True),
        sa.Column('pipeline_version', sa.String(50), nullable=False),
        sa.Column('error_code', sa.String(100), nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('progress', sa.Integer(), default=0, nullable=False),
        sa.Column('current_step', sa.String(100), nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'detector_results',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('job_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('analysis_jobs.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('detector_name', sa.String(100), nullable=False),
        sa.Column('model_version', sa.String(50), nullable=False),
        sa.Column('label', sa.String(100), nullable=True),
        sa.Column('confidence', sa.Float(), nullable=True),
        sa.Column('raw_output', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('processing_time_ms', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'evidence_items',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('investigation_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('investigations.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('media_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('media_assets.id', ondelete='SET NULL'), nullable=True, index=True),
        sa.Column('category', evidence_category, nullable=False),
        sa.Column('severity', evidence_severity, nullable=False),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('evidence_data', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('detector_result_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('detector_results.id', ondelete='SET NULL'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'media_frames',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('media_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('media_assets.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('frame_number', sa.Integer(), nullable=False),
        sa.Column('timestamp_seconds', sa.Float(), nullable=False),
        sa.Column('storage_path', sa.String(1000), nullable=False),
        sa.Column('width', sa.Integer(), nullable=False),
        sa.Column('height', sa.Integer(), nullable=False),
        sa.Column('is_keyframe', sa.Boolean(), default=False, nullable=False),
        sa.Column('metadata', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'provenance_records',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('media_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('media_assets.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('validation_status', provenance_status, default='unverified', nullable=False),
        sa.Column('manifest_data', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('trust_anchors', postgresql.JSONB(), default=[], nullable=False),
        sa.Column('validation_errors', postgresql.JSONB(), default=[], nullable=False),
        sa.Column('c2pa_version', sa.String(50), nullable=True),
        sa.Column('claim_generator', sa.String(200), nullable=True),
        sa.Column('claim_signature', sa.Text(), nullable=True),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'reports',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('investigation_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('investigations.id', ondelete='CASCADE'), nullable=False, index=True),
        sa.Column('status', report_status, default='generating', nullable=False),
        sa.Column('format', report_format, default='pdf', nullable=False),
        sa.Column('title', sa.String(500), nullable=False),
        sa.Column('executive_summary', sa.Text(), nullable=True),
        sa.Column('content', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('storage_path', sa.String(1000), nullable=True),
        sa.Column('file_size', sa.Integer(), nullable=True),
        sa.Column('generated_by', sa.String(100), nullable=False),
        sa.Column('model_version', sa.String(50), nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        'audit_logs',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('investigation_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('investigations.id', ondelete='SET NULL'), nullable=True, index=True),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('profiles.id', ondelete='SET NULL'), nullable=True, index=True),
        sa.Column('action', sa.String(100), nullable=False),
        sa.Column('resource_type', sa.String(50), nullable=True),
        sa.Column('resource_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('details', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('ip_address', sa.String(45), nullable=True),
        sa.Column('user_agent', sa.String(500), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table(
        'model_registry',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.String(100), nullable=False, unique=True),
        sa.Column('display_name', sa.String(200), nullable=False),
        sa.Column('model_type', model_type, nullable=False),
        sa.Column('version', sa.String(50), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('source', sa.String(200), nullable=False),
        sa.Column('source_identifier', sa.String(500), nullable=False),
        sa.Column('license', sa.String(100), nullable=True),
        sa.Column('status', model_status, default='testing', nullable=False),
        sa.Column('config', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('metrics', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('input_spec', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('output_spec', postgresql.JSONB(), default={}, nullable=False),
        sa.Column('deployed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('deprecated_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )

    # Create indexes
    op.create_index('idx_investigations_user_created', 'investigations', ['user_id', 'created_at'])
    op.create_index('idx_investigations_status_created', 'investigations', ['status', 'created_at'])
    op.create_index('idx_media_assets_investigation_type', 'media_assets', ['investigation_id', 'media_type'])
    op.create_index('uq_media_assets_sha256', 'media_assets', ['sha256'], unique=True)
    op.create_index('idx_analysis_jobs_media_status', 'analysis_jobs', ['media_id', 'status'])
    op.create_index('idx_analysis_jobs_status_created', 'analysis_jobs', ['status', 'created_at'])
    op.create_index('idx_detector_results_job_detector', 'detector_results', ['job_id', 'detector_name'])
    op.create_index('idx_detector_results_label', 'detector_results', ['label'])
    op.create_index('idx_evidence_items_investigation_category', 'evidence_items', ['investigation_id', 'category'])
    op.create_index('idx_evidence_items_severity', 'evidence_items', ['severity'])
    op.create_index('idx_media_frames_media_timestamp', 'media_frames', ['media_id', 'timestamp_seconds'])
    op.create_index('idx_media_frames_media_keyframe', 'media_frames', ['media_id', 'is_keyframe'])
    op.create_index('idx_provenance_records_media_status', 'provenance_records', ['media_id', 'validation_status'])
    op.create_index('idx_reports_investigation_status', 'reports', ['investigation_id', 'status'])
    op.create_index('idx_audit_logs_investigation_created', 'audit_logs', ['investigation_id', 'created_at'])
    op.create_index('idx_audit_logs_user_created', 'audit_logs', ['user_id', 'created_at'])
    op.create_index('idx_audit_logs_action_created', 'audit_logs', ['action', 'created_at'])
    op.create_index('idx_model_registry_type_status', 'model_registry', ['model_type', 'status'])
    op.create_index('idx_model_registry_name_version', 'model_registry', ['name', 'version'])


def downgrade() -> None:
    # Drop tables in reverse order
    op.drop_table('model_registry')
    op.drop_table('audit_logs')
    op.drop_table('reports')
    op.drop_table('provenance_records')
    op.drop_table('media_frames')
    op.drop_table('evidence_items')
    op.drop_table('detector_results')
    op.drop_table('analysis_jobs')
    op.drop_table('media_assets')
    op.drop_table('investigations')
    op.drop_table('profiles')

    # Drop enums
    model_status = postgresql.ENUM(name='model_status')
    model_status.drop(op.get_bind())

    model_type = postgresql.ENUM(name='model_type')
    model_type.drop(op.get_bind())

    report_format = postgresql.ENUM(name='report_format')
    report_format.drop(op.get_bind())

    report_status = postgresql.ENUM(name='report_status')
    report_status.drop(op.get_bind())

    provenance_status = postgresql.ENUM(name='provenance_status')
    provenance_status.drop(op.get_bind())

    evidence_severity = postgresql.ENUM(name='evidence_severity')
    evidence_severity.drop(op.get_bind())

    evidence_category = postgresql.ENUM(name='evidence_category')
    evidence_category.drop(op.get_bind())

    job_status = postgresql.ENUM(name='job_status')
    job_status.drop(op.get_bind())

    media_type = postgresql.ENUM(name='media_type')
    media_type.drop(op.get_bind())

    investigation_status = postgresql.ENUM(name='investigation_status')
    investigation_status.drop(op.get_bind())

    user_role = postgresql.ENUM(name='user_role')
    user_role.drop(op.get_bind())