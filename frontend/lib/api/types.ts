export type MediaType = 'image' | 'video' | 'audio';
export type InvestigationStatus = 'created' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'retrying';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface Investigation {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: InvestigationStatus;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  media_count: number;
  evidence_count: number;
}

export interface InvestigationList {
  investigations: Investigation[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DetectorResult {
  id: string;
  job_id?: string;
  detector_name: string;
  model_version: string;
  label: string | null;
  confidence: number | null;
  raw_output: Record<string, unknown>;
  processing_time_ms: number | null;
  created_at: string;
}

export interface AnalysisJob {
  id: string;
  status: JobStatus;
  pipeline_version: string;
  progress: number;
  current_step: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  detector_results?: DetectorResult[];
}

export interface MediaAsset {
  id: string;
  investigation_id: string;
  media_type: MediaType;
  original_filename: string | null;
  mime_type: string;
  file_size: number;
  sha256: string;
  storage_path: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  analysis_jobs: AnalysisJob[];
}

export interface EvidenceItem {
  id: string;
  investigation_id: string;
  media_id: string | null;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  evidence_data: Record<string, unknown>;
  detector_result_id: string | null;
  created_at: string;
}

export interface InvestigationDetail extends Investigation {
  media_assets: MediaAsset[];
  evidence_items: EvidenceItem[];
}

export interface EvidenceListResponse {
  evidence_items: EvidenceItem[];
  total: number;
  categories: Record<string, number>;
  severities: Record<string, number>;
}

export interface MediaUploadResponse {
  success: boolean;
  media_id: string;
  investigation_id: string;
  sha256: string;
  media_type: MediaType;
  status: string;
  message: string;
}

export interface AnalysisStatus {
  job_id: string;
  status: JobStatus;
  progress: number;
  current_step: string | null;
  pipeline_version: string;
  error_code: string | null;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  validation: string;
  metadata: string;
  media_analysis: string;
  evidence_fusion: string;
  report: string;
}

export interface FusionResponse {
  investigation_id: string;
  overall_assessment: 'verified_provenance' | 'manipulation_indicators' | 'inconclusive' | 'no_credential_found';
  evidence_summary: Record<string, { count: number; indicators: Array<{ title: string; severity: string; media_id: string }> }>;
  contradictory_findings: Array<Record<string, unknown>>;
  recommendations: string[];
  generated_at: string;
}

export interface Report {
  id: string;
  investigation_id: string;
  status: 'generating' | 'completed' | 'failed';
  format: 'pdf' | 'json' | 'html';
  title: string;
  executive_summary: string | null;
  content: {
    metadata?: Record<string, unknown>;
    media_assets?: MediaAsset[];
    evidence_summary?: Record<string, { count: number; items: EvidenceItem[] }>;
    detailed_findings?: Array<Record<string, unknown>>;
    limitations?: string[];
    recommendations?: string[];
  };
  storage_path: string | null;
  file_size: number | null;
  generated_by: string;
  model_version: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ReportDownload {
  report_id: string;
  download_url: string;
  expires_at: string;
  filename: string;
}
