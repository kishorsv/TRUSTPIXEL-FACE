-- Row Level Security Policies for TRUSTPIXEL
-- Run these after creating tables and enabling RLS

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigations ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE detector_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_frames ENABLE ROW LEVEL SECURITY;
ALTER TABLE provenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_registry ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only see their own profile
CREATE POLICY profiles_select_own ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY profiles_update_own ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Investigations: Users can only access their own investigations
CREATE POLICY investigations_select_own ON investigations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY investigations_insert_own ON investigations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY investigations_update_own ON investigations
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY investigations_delete_own ON investigations
    FOR DELETE USING (auth.uid() = user_id);

-- Media Assets: Users can only access media from their investigations
CREATE POLICY media_assets_select_own ON media_assets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = media_assets.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

CREATE POLICY media_assets_insert_own ON media_assets
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = media_assets.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

CREATE POLICY media_assets_delete_own ON media_assets
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = media_assets.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Analysis Jobs: Users can only access jobs for their media
CREATE POLICY analysis_jobs_select_own ON analysis_jobs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM media_assets
            JOIN investigations ON investigations.id = media_assets.investigation_id
            WHERE media_assets.id = analysis_jobs.media_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Detector Results: Users can only access results for their jobs
CREATE POLICY detector_results_select_own ON detector_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM analysis_jobs
            JOIN media_assets ON media_assets.id = analysis_jobs.media_id
            JOIN investigations ON investigations.id = media_assets.investigation_id
            WHERE analysis_jobs.id = detector_results.job_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Evidence Items: Users can only access evidence from their investigations
CREATE POLICY evidence_items_select_own ON evidence_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = evidence_items.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

CREATE POLICY evidence_items_insert_own ON evidence_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = evidence_items.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Media Frames: Users can only access frames from their media
CREATE POLICY media_frames_select_own ON media_frames
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM media_assets
            JOIN investigations ON investigations.id = media_assets.investigation_id
            WHERE media_assets.id = media_frames.media_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Provenance Records: Users can only access provenance for their media
CREATE POLICY provenance_records_select_own ON provenance_records
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM media_assets
            JOIN investigations ON investigations.id = media_assets.investigation_id
            WHERE media_assets.id = provenance_records.media_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Reports: Users can only access reports for their investigations
CREATE POLICY reports_select_own ON reports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = reports.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

CREATE POLICY reports_insert_own ON reports
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = reports.investigation_id
            AND investigations.user_id = auth.uid()
        )
    );

-- Audit Logs: Users can only access audit logs for their investigations
CREATE POLICY audit_logs_select_own ON audit_logs
    FOR SELECT USING (
        (investigation_id IS NULL AND user_id = auth.uid())
        OR (investigation_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM investigations
            WHERE investigations.id = audit_logs.investigation_id
            AND investigations.user_id = auth.uid()
        ))
    );

-- Model Registry: All authenticated users can read (public model info)
CREATE POLICY model_registry_select_all ON model_registry
    FOR SELECT USING (auth.role() = 'authenticated');

-- Only admins can modify model registry
CREATE POLICY model_registry_admin_modify ON model_registry
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;