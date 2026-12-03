import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, FileText, Video, Image, Mic, ArrowRight, Clock, CheckCircle, AlertCircle, TrendingUp, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Progress, StepProgress } from '@/components/ui/Progress'
import { Tabs, SimpleTabs } from '@/components/ui/Tabs'
import { cn } from '@/utils/cn'
import { formatRelativeTime, formatBytes } from '@/utils/cn'

const mockInvestigation = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: 'Suspicious Video Analysis - Case #2024-001',
  description: 'Investigate viral video from social media showing impossible physics',
  status: 'completed',
  created_at: '2024-01-15T10:30:00Z',
  updated_at: '2024-01-15T11:45:00Z',
  media_assets: [
    {
      id: '660e8400-e29b-41d4-a716-446655440001',
      media_type: 'video',
      original_filename: 'suspicious_video.mp4',
      mime_type: 'video/mp4',
      file_size: 104857600,
      sha256: 'a7f3c2e9b4d1f8e6a5c3b2d1e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
      duration_seconds: 45.5,
      width: 1920,
      height: 1080,
      analysis_jobs: [
        {
          id: '770e8400-e29b-41d4-a716-446655440002',
          status: 'completed',
          pipeline_version: '1.0.0',
          progress: 100,
          detector_results: [
            { detector_name: 'smaug_image_detector', model_version: '1.0.0', label: 'synthetic', confidence: 0.87, processing_time_ms: 1250 },
            { detector_name: 'temporal_analyzer', model_version: '1.0.0', label: 'inconsistency_detected', confidence: 0.72, processing_time_ms: 3400 },
            { detector_name: 'sync_analyzer', model_version: '1.0.0', label: 'desync_detected', confidence: 0.68, processing_time_ms: 890 },
          ]
        }
      ]
    }
  ],
  evidence_count: 3,
}

export function InvestigationDetail() {
  const { id } = useParams()
  const investigation = mockInvestigation

  const statusConfig = {
    created: { label: 'Created', color: 'violet' },
    processing: { label: 'Processing', color: 'electric' },
    completed: { label: 'Completed', color: 'emerald' },
    failed: { label: 'Failed', color: 'coral' },
    cancelled: { label: 'Cancelled', color: 'deep' },
  }

  const currentStatus = investigation.status
  const statusInfo = statusConfig[currentStatus as keyof typeof statusConfig] || { label: currentStatus, color: 'deep' }

  const steps = [
    { label: 'File Validation', completed: true },
    { label: 'Hash Calculation', completed: true },
    { label: 'Metadata Extraction', completed: true },
    { label: 'Media Analysis', completed: currentStatus === 'completed' },
    { label: 'Evidence Fusion', completed: currentStatus === 'completed' },
    { label: 'Report Generation', completed: currentStatus === 'completed' },
  ]

  return (
    <div className="space-y-6 animate-in">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <Link to="/dashboard" className="btn-ghost btn-sm mb-4 inline-flex">
              <RotateCcw className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-electric-500/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-electric-400" />
              </div>
              <div>
                <h1 className="text-display-md font-display text-white">{investigation.title}</h1>
                <p className="text-body-md text-deep-300">{investigation.description}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={currentStatus} />
            <Link to={`/investigations/${id}/report`}>
              <Button variant="outline" leftIcon={<FileText className="w-4 h-4" />}>
                View Report
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Metadata Cards */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Clock} label="Created" value={formatRelativeTime(investigation.created_at)} />
        <StatCard icon={TrendingUp} label="Status" value={<StatusBadge status={currentStatus} />} />
        <StatCard icon={Video} label="Media Files" value={investigation.media_assets.length} />
        <StatCard icon={CheckCircle} label="Evidence Items" value={investigation.evidence_count} />
      </motion.div>

      {/* Tabs */}
      <SimpleTabs
        tabs={[
          { id: 'overview', label: 'Overview', icon: <TrendingUp className="w-4 h-4" /> },
          { id: 'media', label: 'Media Assets', icon: <Video className="w-4 h-4" /> },
          { id: 'analysis', label: 'Analysis', icon: <Zap className="w-4 h-4" /> },
          { id: 'evidence', label: 'Evidence', icon: <FileText className="w-4 h-4" /> },
        ]}
        activeTab="overview"
        onChange={() => {}}
        variant="pills"
      >
        <div className="space-y-6">
          {/* Media Assets */}
          <div>
            <h2 className="text-heading-lg text-white mb-4">Media Assets</h2>
            <div className="space-y-3">
              {investigation.media_assets.map((media) => (
                <MediaAssetCard key={media.id} media={media} />
              ))}
            </div>
          </div>

          {/* Analysis Progress */}
          <div>
            <h2 className="text-heading-lg text-white mb-4">Analysis Progress</h2>
            <StepProgress steps={steps} orientation="vertical" />
          </div>

          {/* Detector Results */}
          {investigation.media_assets[0]?.analysis_jobs[0] && (
            <div>
              <h2 className="text-heading-lg text-white mb-4">Detector Results</h2>
              <div className="space-y-3">
                {investigation.media_assets[0].analysis_jobs[0].detector_results.map((dr, i) => (
                  <DetectorResultCard key={i} result={dr} />
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="pt-6 border-t border-glass-border">
            <h2 className="text-heading-md text-white mb-4">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <Link to={`/investigations/${id}/fusion`}>
                <Button leftIcon={<Zap className="w-4 h-4" />}>Run Evidence Fusion</Button>
              </Link>
              <Link to={`/investigations/${id}/report`}>
                <Button variant="outline" leftIcon={<FileText className="w-4 h-4" />}>Generate Report</Button>
              </Link>
              <Button variant="ghost" leftIcon={<RotateCcw className="w-4 h-4" />}>Retry Analysis</Button>
            </div>
          </div>
        </div>
      </SimpleTabs>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number | React.ReactNode }) {
  return (
    <Card variant="glass">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-electric-400" />
        </div>
        <div>
          <p className="text-caption text-deep-400">{label}</p>
          <p className="text-heading-md text-white">{value}</p>
        </div>
      </div>
    </Card>
  )
}

function MediaAssetCard({ media }: { media: any }) {
  const icons = { image: Image, video: Video, audio: Mic }
  const Icon = icons[media.media_type as keyof typeof icons] || FileText
  const colors = { image: 'violet', video: 'electric', audio: 'emerald' }
  const color = colors[media.media_type as keyof typeof colors] || 'deep'

  const job = media.analysis_jobs[0]
  const progress = job ? (job.status === 'completed' ? 100 : job.status === 'processing' ? 65 : 0) : 0

  return (
    <Card variant="glass">
      <div className="flex items-center gap-4">
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${color}-500/20`)}>
          <Icon className="w-6 h-6" style={{ color: `var(--tw-bg-opacity)` }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-white truncate">{media.original_filename}</p>
          <div className="flex flex-wrap gap-4 mt-1 text-body-sm text-deep-400">
            <span className="capitalize">{media.media_type}</span>
            <span>{formatBytes(media.file_size)}</span>
            {media.duration_seconds && <span>{media.duration_seconds.toFixed(1)}s</span>}
            {media.width && media.height && <span>{media.width}×{media.height}</span>}
          </div>
          {job && (
            <Progress value={progress} max={100} size="sm" showLabel variant={progress === 100 ? 'success' : 'default'} className="mt-2 w-48" />
          )}
        </div>
        {job && (
          <StatusBadge status={job.status} />
        )}
      </div>
    </Card>
  )
}

function DetectorResultCard({ result }: { result: any }) {
  const confidence = result.confidence !== null ? Math.round(result.confidence * 100) : null
  const hasResult = result.label !== null

  return (
    <Card variant="glass">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white">{result.detector_name}</span>
            <Badge variant="neutral" size="sm">v{result.model_version}</Badge>
          </div>
          <p className="text-body-sm text-deep-400">
            {hasResult ? `Result: ${result.label}${confidence !== null ? ` (${confidence}%)` : ''}` : 'No result'}
          </p>
        </div>
        {hasResult && confidence !== null && (
          <div className="w-16 h-16">
            <svg viewBox="0 0 64 64" className="transform -rotate-90">
              <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="none" className="text-deep-800" />
              <circle
                cx="32" cy="32" r="28"
                stroke={confidence > 70 ? 'rgb(16,185,129)' : confidence > 40 ? 'rgb(245,158,11)' : 'rgb(234,88,12)'}
                strokeWidth="4"
                fill="none"
                strokeDasharray={2 * Math.PI * 28}
                strokeDashoffset={2 * Math.PI * 28 * (1 - confidence / 100)}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
          </div>
        )}
      </div>
    </Card>
  )
}