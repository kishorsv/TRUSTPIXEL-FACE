import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Image, ArrowLeft, RotateCcw, Download, Eye, CheckCircle, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { cn } from '@/utils/cn'

const mockResults = {
  media: {
    id: '660e8400-e29b-41d4-a716-446655440001',
    original_filename: 'suspicious_image.jpg',
    mime_type: 'image/jpeg',
    file_size: 2048576,
    sha256: 'a7f3c2e9b4d1f8e6a5c3b2d1e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
    width: 1920,
    height: 1080,
  },
  job: {
    id: '770e8400-e29b-41d4-a716-446655440002',
    status: 'completed',
    pipeline_version: '1.0.0',
    detector_results: [
      { detector_name: 'smaug_image_detector', model_version: '1.0.0', label: 'synthetic', confidence: 0.87, processing_time_ms: 1250 },
      { detector_name: 'ela_analyzer', model_version: '1.0.0', label: 'anomalies_detected', confidence: 0.72, processing_time_ms: 890 },
      { detector_name: 'exif_analyzer', model_version: '1.0.0', label: 'inconsistent', confidence: 0.65, processing_time_ms: 120 },
    ]
  },
  investigation_id: '550e8400-e29b-41d4-a716-446655440000',
}

export function ImageAnalysis() {
  const { id } = useParams()
  const { media, job, investigation_id } = mockResults

  return (
    <div className="space-y-6 animate-in">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link to={`/investigations/${investigation_id}`} className="btn-ghost btn-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Investigation
            </Link>
            <div>
              <h1 className="text-display-md font-display text-white">Image Analysis</h1>
              <p className="text-body-md text-deep-300">{media.original_filename}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={job.status} />
            <Link to={`/investigations/${investigation_id}/report`}>
              <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                Download Report
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Media Preview & Info */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid lg:grid-cols-3 gap-6">
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card variant="strong">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-heading-lg text-white">Image Preview</h2>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" leftIcon={<Eye className="w-4 h-4" />}>Full Screen</Button>
                <Button variant="ghost" size="sm" leftIcon={<Download className="w-4 h-4" />}>Download</Button>
              </div>
            </div>
            <div className="aspect-video bg-deep-900/50 rounded-xl flex items-center justify-center border border-deep-800">
              <div className="text-center text-deep-400">
                <Image className="w-16 h-16 mx-auto mb-4 text-deep-600" />
                <p className="text-body-lg">Image Preview</p>
                <p className="text-body-sm mt-2">1920 × 1080 • 2.0 MB</p>
                <p className="text-caption text-deep-500 mt-1">SHA-256: {media.sha256.slice(0, 16)}...</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card variant="strong">
            <h2 className="text-heading-lg text-white mb-4">Image Metadata</h2>
            <div className="space-y-3">
              <MetaRow label="Filename" value={media.original_filename} />
              <MetaRow label="Dimensions" value={`${media.width} × ${media.height}`} />
              <MetaRow label="File Size" value={formatBytes(media.file_size)} />
              <MetaRow label="MIME Type" value={media.mime_type} />
              <MetaRow label="SHA-256" value={media.sha256} monospace />
              <MetaRow label="Pipeline" value={job.pipeline_version} />
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Detector Results */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-heading-lg text-white">Detector Results</h2>
          <Badge variant="neutral" size="sm">{job.detector_results.length} detectors</Badge>
        </div>
        <div className="space-y-3">
          {job.detector_results.map((dr, i) => (
            <DetectorResultCard key={i} result={dr} />
          ))}
        </div>
      </motion.div>

      {/* Analysis Steps */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h2 className="text-heading-lg text-white mb-4">Analysis Pipeline</h2>
        <div className="space-y-3">
          {[
            { label: 'File Validation', status: 'completed' as const },
            { label: 'SHA-256 Calculation', status: 'completed' as const },
            { label: 'Metadata Extraction', status: 'completed' as const },
            { label: 'AI Image Detection', status: 'completed' as const },
            { label: 'Error Level Analysis', status: 'completed' as const },
            { label: 'EXIF Analysis', status: 'completed' as const },
            { label: 'Evidence Fusion', status: 'completed' as const },
            { label: 'Report Generation', status: 'completed' as const },
          ].map((step, i) => (
            <AnalysisStep key={i} step={step} />
          ))}
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="pt-6 border-t border-glass-border">
        <div className="flex flex-wrap gap-3">
          <Link to={`/investigations/${investigation_id}/fusion`}>
            <Button leftIcon={<Zap className="w-4 h-4" />}>Run Evidence Fusion</Button>
          </Link>
          <Link to={`/investigations/${investigation_id}/report`}>
            <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>Generate Report</Button>
          </Link>
          <Button variant="ghost" leftIcon={<RotateCcw className="w-4 h-4" />}>Re-run Analysis</Button>
        </div>
      </motion.div>
    </div>
  )
}

function MetaRow({ label, value, monospace = false }: { label: string; value: string; monospace?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-deep-800/50 last:border-0">
      <span className="text-body-sm text-deep-400">{label}</span>
      <span className={cn('text-body-sm font-medium text-white truncate max-w-[200px]', monospace && 'font-mono text-deep-300')}>
        {value}
      </span>
    </div>
  )
}

function DetectorResultCard({ result }: { result: any }) {
  const confidence = result.confidence !== null ? Math.round(result.confidence * 100) : null
  const hasResult = result.label !== null

  const severityColors = {
    critical: 'coral',
    high: 'coral',
    medium: 'amber',
    low: 'emerald',
    info: 'electric',
  }

  const getSeverity = (label: string | null, conf: number | null) => {
    if (!label || conf === null) return 'info'
    if (label === 'synthetic' || label === 'manipulation_detected') {
      if (conf > 0.8) return 'critical'
      if (conf > 0.6) return 'high'
      return 'medium'
    }
    if (label === 'authentic' || label === 'consistent') return 'low'
    return 'info'
  }

  const severity = getSeverity(result.label, result.confidence)

  return (
    <Card variant="glass">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white">{result.detector_name}</span>
            <Badge variant="neutral" size="sm">v{result.model_version}</Badge>
            <Badge variant={severityColors[severity as keyof typeof severityColors] as any} size="sm">{severity}</Badge>
          </div>
          <p className="text-body-sm text-deep-400 mb-2">
            {result.label ? `Result: ${result.label}${confidence !== null ? ` (${confidence}%)` : ''}` : 'No result'}
          </p>
          <div className="flex items-center gap-2 text-body-xs text-deep-500">
            <span>Processing time: {result.processing_time_ms}ms</span>
          </div>
        </div>
        {hasResult && confidence !== null && (
          <CircularProgress value={confidence} size={64} strokeWidth={4} showLabel variant={confidence > 70 ? 'success' : confidence > 40 ? 'warning' : 'danger'} />
        )}
      </div>
    </Card>
  )
}

function AnalysisStep({ step }: { step: { label: string; status: 'completed' | 'processing' | 'pending' } }) {
  const statusColors = {
    completed: 'emerald',
    processing: 'electric',
    pending: 'deep',
  }
  const statusIcons = {
    completed: CheckCircle,
    processing: null,
    pending: null,
  }

  return (
    <div className="flex items-center gap-3 p-3 glass-panel-light rounded-xl">
      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', `bg-${statusColors[step.status]}-500/20`)}>
        {step.status === 'completed' && <CheckCircle className="w-4 h-4" style={{ color: `var(--tw-bg-opacity)` }} />}
        {step.status === 'processing' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
        {step.status === 'pending' && <span className="text-caption font-mono text-deep-500">—</span>}
      </div>
      <span className="text-body-sm text-white">{step.label}</span>
      <span className="ml-auto text-caption text-deep-500 capitalize">{step.status}</span>
    </div>
  )
}

import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Download, Zap, Eye, RotateCcw, CheckCircle } from 'lucide-react'
import { CircularProgress } from '@/components/ui/Progress'