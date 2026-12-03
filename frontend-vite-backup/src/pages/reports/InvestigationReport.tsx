import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, ArrowLeft, Download, FileText, CheckCircle, AlertCircle, Clock, FileText as FileTextIcon, Video, Image, Mic, Shield, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge, SeverityBadge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { cn, formatRelativeTime, formatBytes } from '@/utils/cn'

const mockReport = {
  id: '880e8400-e29b-41d4-a716-446655440000',
  investigation_id: '550e8400-e29b-41d4-a716-446655440000',
  status: 'completed',
  format: 'pdf',
  title: 'Investigation Report: Suspicious Video Analysis - Case #2024-001',
  executive_summary: 'This investigation analyzed 1 media asset and identified 3 forensic evidence items. High-confidence indicators detected: Synthetic Media Detection (87%), Temporal Inconsistency (72%), Audio-Video Desync (68%). Valid C2PA provenance credentials were not found. Evidence suggests potential synthetic generation and manipulation.',
  content: {
    metadata: {
      investigation_id: '550e8400-e29b-41d4-a716-446655440000',
      title: 'Suspicious Video Analysis - Case #2024-001',
      description: 'Investigate viral video from social media showing impossible physics',
      status: 'completed',
      created_at: '2024-01-15T10:30:00Z',
      completed_at: '2024-01-15T11:45:00Z',
      report_generated_at: '2024-01-15T11:46:00Z',
    },
    executive_summary: 'This investigation analyzed 1 media asset and identified 3 forensic evidence items. High-confidence indicators detected: Synthetic Media Detection (87%), Temporal Inconsistency (72%), Audio-Video Desync (68%). Valid C2PA provenance credentials were not found. Evidence suggests potential synthetic generation and manipulation.',
    media_assets: [{
      id: '660e8400-e29b-41d4-a716-446655440001',
      type: 'video',
      filename: 'suspicious_video.mp4',
      mime_type: 'video/mp4',
      file_size: 104857600,
      sha256: 'a7f3c2e9b4d1f8e6a5c3b2d1e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
      width: 1920,
      height: 1080,
      duration_seconds: 45.5,
      analysis_jobs: [{
        id: '770e8400-e29b-41d4-a716-446655440002',
        status: 'completed',
        pipeline_version: '1.0.0',
        detector_results: [
          { detector_name: 'smaug_image_detector', model_version: '1.0.0', label: 'synthetic', confidence: 0.87, processing_time_ms: 1250 },
          { detector_name: 'temporal_analyzer', model_version: '1.0.0', label: 'inconsistency_detected', confidence: 0.72, processing_time_ms: 3400 },
          { detector_name: 'sync_analyzer', model_version: '1.0.0', label: 'desync_detected', confidence: 0.68, processing_time_ms: 890 },
        ]
      }]
    }],
    evidence_summary: {
      model: { count: 1, items: [{ title: 'smaug_image_detector: synthetic', severity: 'critical' }] },
      pixel: { count: 0, items: [] },
      metadata: { count: 0, items: [] },
      provenance: { count: 1, items: [{ title: 'C2PA: not_found', severity: 'low' }] },
      temporal: { count: 1, items: [{ title: 'temporal_analyzer: inconsistency_detected', severity: 'high' }] },
      audio: { count: 0, items: [] },
      synchronization: { count: 1, items: [{ title: 'sync_analyzer: desync_detected', severity: 'medium' }] },
    },
    detailed_findings: [
      { category: 'model', severity: 'critical', title: 'smaug_image_detector: synthetic', description: 'AI-generated image detector returned "synthetic" with 87% confidence.', evidence_data: { detector: 'smaug_image_detector', model_version: '1.0.0', label: 'synthetic', confidence: 0.87 } },
      { category: 'temporal', severity: 'high', title: 'temporal_analyzer: inconsistency_detected', description: 'Temporal analyzer detected frame-level inconsistencies suggesting manipulation.', evidence_data: { detector: 'temporal_analyzer', model_version: '1.0.0', label: 'inconsistency_detected', confidence: 0.72 } },
      { category: 'synchronization', severity: 'medium', title: 'sync_analyzer: desync_detected', description: 'Audio-video sync analysis detected 240ms offset.', evidence_data: { detector: 'sync_analyzer', model_version: '1.0.0', label: 'desync_detected', confidence: 0.68 } },
      { category: 'provenance', severity: 'low', title: 'C2PA: not_found', description: 'No verifiable C2PA credentials found in media.', evidence_data: { validation_status: 'not_found', errors: ['No C2PA manifest found'] } },
    ],
    provenance: [{
      media_id: '660e8400-e29b-41d4-a716-446655440001',
      validation_status: 'not_found',
      manifest: {},
      trust_anchors: [],
      errors: ['No C2PA manifest found'],
    }],
    limitations: [
      'Detector results are probabilistic and may produce false positives/negatives.',
      'Models may not generalize to unseen generation methods.',
      'Absence of detected manipulation does not prove authenticity.',
      'Metadata can be stripped or modified without leaving traces.',
      'C2PA credentials verify cryptographic provenance, not content truthfulness.',
      'Analysis limited to submitted media; original source not available.',
    ],
    recommendations: [
      'Seek original source media for comparison.',
      'Verify provenance through alternative channels.',
      'Consider expert forensic analysis for legal proceedings.',
      'Re-analyze with updated models as they become available.',
    ],
  },
  generated_by: 'template',
  model_version: 'gemini-1.5-pro',
  created_at: '2024-01-15T11:46:00Z',
  completed_at: '2024-01-15T11:46:00Z',
}

export function InvestigationReport() {
  const { id } = useParams()
  const report = mockReport

  return (
    <div className="space-y-6 animate-in max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link to={`/investigations/${report.investigation_id}`} className="btn-ghost btn-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Investigation
            </Link>
            <div>
              <h1 className="text-display-md font-display text-white">Investigation Report</h1>
              <p className="text-body-md text-deep-300">Generated {formatRelativeTime(report.created_at)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
              Download PDF
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Report Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
        <Card variant="strong">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-display-md font-display text-white">{report.title}</h1>
              <p className="text-body-md text-deep-300 mt-1">{report.content.metadata.description}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-emerald-400">COMPLETED</p>
                <p className="text-caption text-deep-400">Status</p>
              </div>
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-electric-400">{report.content.metadata.media_assets.length}</p>
                <p className="text-caption text-deep-400">Media Assets</p>
              </div>
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-amber-400">
                  {Object.values(report.content.evidence_summary).reduce((sum, cat) => sum + cat.count, 0)}
                </p>
                <p className="text-caption text-deep-400">Evidence Items</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Executive Summary */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card variant="strong">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
              <FileTextIcon className="w-5 h-5 text-electric-400" />
            </div>
            <h2 className="text-heading-lg text-white">Executive Summary</h2>
          </div>
          <div className="prose prose-invert max-w-none">
            <p className="text-body-lg text-deep-300 leading-relaxed">{report.executive_summary}</p>
          </div>
        </Card>
      </motion.div>

      {/* Media Assets */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-heading-lg text-white mb-4">Media Assets Analyzed</h2>
        <div className="space-y-3">
          {report.content.media_assets.map((media) => (
            <MediaAssetCard key={media.id} media={media} />
          ))}
        </div>
      </motion.div>

      {/* Evidence Summary */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="text-heading-lg text-white mb-4">Evidence Summary</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Object.entries(report.content.evidence_summary).map(([category, data]) => (
            <EvidenceSummaryCard key={category} category={category} data={data} />
          ))}
        </div>

        {/* Detailed Findings */}
        <h3 className="text-heading-md text-white mb-3">Detailed Findings</h3>
        <div className="space-y-3">
          {report.content.detailed_findings.map((finding, i) => (
            <FindingCard key={i} finding={finding} index={i + 1} />
          ))}
        </div>
      </motion.div>

      {/* Provenance */}
      {report.content.provenance.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="text-heading-lg text-white mb-4">Provenance Verification</h2>
          <div className="space-y-3">
            {report.content.provenance.map((prov, i) => (
              <ProvenanceCard key={i} provenance={prov} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Limitations */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <h2 className="text-heading-lg text-white mb-4">Limitations</h2>
        <Card variant="glass">
          <ul className="space-y-2">
            {report.content.limitations.map((limitation, i) => (
              <li key={i} className="flex items-start gap-3 text-body-sm text-deep-300">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>{limitation}</span>
              </li>
            ))}
          </ul>
        </Card>
      </motion.div>

      {/* Recommendations */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <h2 className="text-heading-lg text-white mb-4">Recommendations</h2>
        <div className="space-y-2">
          {report.content.recommendations.map((rec, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-start gap-3 p-4 glass-panel-light rounded-xl">
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-body-sm text-deep-300">{rec}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Report Metadata */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-6 pt-6 border-t border-glass-border">
        <div className="grid md:grid-cols-3 gap-4">
          <ReportMetaItem label="Report ID" value={report.id} />
          <ReportMetaItem label="Generated By" value={report.generated_by} />
          <ReportMetaItem label="Model Version" value={report.model_version} />
          <ReportMetaItem label="Investigation ID" value={report.investigation_id} />
          <ReportMetaItem label="Created" value={formatRelativeTime(report.created_at)} />
          <ReportMetaItem label="Format" value={report.format.toUpperCase()} />
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-6 pt-6 border-t border-glass-border">
        <div className="flex flex-wrap gap-3">
          <Button leftIcon={<Download className="w-4 h-4" />}>Download PDF</Button>
          <Button variant="outline" leftIcon={<FileText className="w-4 h-4" />}>Download JSON</Button>
          <Link to={`/investigations/${report.investigation_id}`}>
            <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />}>Back to Investigation</Button>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

function MediaAssetCard({ media }: { media: any }) {
  const icons = { image: Image, video: Video, audio: Mic }
  const Icon = icons[media.type as keyof typeof icons] || FileTextIcon
  const colors = { image: 'violet', video: 'electric', audio: 'emerald' }
  const color = colors[media.type as keyof typeof colors] || 'deep'

  const job = media.analysis_jobs[0]
  const progress = job?.status === 'completed' ? 100 : job?.status === 'processing' ? 65 : 0

  return (
    <Card variant="glass">
      <div className="flex items-center gap-4">
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${color}-500/20`)}>
          <Icon className="w-6 h-6" style={{ color: `var(--tw-bg-opacity)` }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-white truncate">{media.filename}</p>
          <div className="flex flex-wrap gap-4 mt-1 text-body-sm text-deep-400">
            <span className="capitalize">{media.type}</span>
            <span>{formatBytes(media.file_size)}</span>
            {media.duration_seconds && <span>{media.duration_seconds}s</span>}
            {media.width && media.height && <span>{media.width}×{media.height}</span>}
          </div>
          {job && (
            <Progress value={progress} max={100} size="sm" showLabel variant={progress === 100 ? 'success' : 'default'} className="mt-2 w-48" />
          )}
        </div>
        {job && <StatusBadge status={job.status} />}
      </div>
    </Card>
  )
}

function EvidenceSummaryCard({ category, data }: { category: string; data: { count: number; items: any[] } }) {
  const config = {
    model: { label: 'Model', color: 'violet' },
    pixel: { label: 'Pixel', color: 'electric' },
    metadata: { label: 'Metadata', color: 'amber' },
    provenance: { label: 'Provenance', color: 'emerald' },
    temporal: { label: 'Temporal', color: 'violet' },
    audio: { label: 'Audio', color: 'emerald' },
    synchronization: { label: 'Sync', color: 'electric' },
    cross_media: { label: 'Cross-Media', color: 'violet' },
  }
  const cfg = config[category as keyof typeof config] || { label: category, color: 'deep' }

  return (
    <Card variant="glass">
      <div className="flex items-center gap-2 mb-2">
        <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center', `bg-${cfg.color}-500/20`)}>
          <span className="text-caption font-medium" style={{ color: `var(--tw-bg-opacity)` }}>{cfg.label[0]}</span>
        </div>
        <h3 className="text-heading-sm text-white">{cfg.label}</h3>
      </div>
      <p className="text-display-md font-display font-mono text-white">{data.count}</p>
      <p className="text-caption text-deep-400">{data.count > 0 ? 'View details' : 'No indicators'}</p>
    </Card>
  )
}

function FindingCard({ finding, index }: { finding: any; index: number }) {
  const severityColors = {
    critical: 'coral',
    high: 'coral',
    medium: 'amber',
    low: 'emerald',
    info: 'electric',
  }
  const color = severityColors[finding.severity as keyof typeof severityColors] || 'deep'

  return (
    <Card variant="glass">
      <div className="flex items-start gap-4">
        <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', `bg-${color}-500/20`)}>
          <span className="text-caption font-mono font-bold" style={{ color: `var(--tw-bg-opacity)` }}>{index}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white">{finding.title}</span>
            <SeverityBadge severity={finding.severity} />
          </div>
          <p className="text-body-sm text-deep-400 mb-2">{finding.description}</p>
          <div className="flex flex-wrap gap-2 text-body-xs text-deep-500">
            <Badge variant="neutral" size="sm">{finding.category}</Badge>
            <Badge variant="neutral" size="sm">{finding.evidence_data.detector}</Badge>
          </div>
        </div>
      </div>
    </Card>
  )
}

function ProvenanceCard({ provenance }: { provenance: any }) {
  const statusConfig = {
    valid: { label: 'Valid', color: 'emerald', icon: CheckCircle },
    invalid: { label: 'Invalid', color: 'coral', icon: AlertCircle },
    not_found: { label: 'Not Found', color: 'amber', icon: AlertTriangle },
    error: { label: 'Error', color: 'coral', icon: AlertCircle },
    unverified: { label: 'Unverified', color: 'deep', icon: Shield },
  }
  const cfg = statusConfig[provenance.validation_status as keyof typeof statusConfig] || statusConfig.unverified
  const Icon = cfg.icon

  return (
    <Card variant="glass">
      <div className="flex items-start gap-4">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', `bg-${cfg.color}-500/20`)}>
          <Icon className="w-5 h-5" style={{ color: `var(--tw-bg-opacity)` }} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white">C2PA Provenance Verification</span>
            <Badge variant={cfg.color as any}>{cfg.label}</Badge>
          </div>
          <p className="text-body-sm text-deep-400">
            {provenance.errors.length > 0 ? provenance.errors.join(', ') : 'No validation errors'}
          </p>
          {provenance.claim_generator && (
            <p className="text-body-xs text-deep-500 mt-1">Claim Generator: {provenance.claim_generator}</p>
          )}
        </div>
        <StatusBadge status={provenance.validation_status} />
      </div>
    </Card>
  )
}

function ReportMetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-panel-light p-4 rounded-xl">
      <p className="text-caption text-deep-400 mb-1">{label}</p>
      <p className="text-body-sm font-mono text-white truncate">{value}</p>
    </div>
  )
}

import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Download, Zap, ArrowLeft, FileText, CheckCircle, AlertTriangle, Shield } from 'lucide-react'