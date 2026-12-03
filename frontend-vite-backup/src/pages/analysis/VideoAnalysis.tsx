import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Video, ArrowLeft, Download, RotateCcw, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Progress, CircularProgress } from '@/components/ui/Progress'
import { cn, formatBytes } from '@/utils/cn'

const mockVideoResults = {
  media: {
    id: '660e8400-e29b-41d4-a716-446655440001',
    original_filename: 'suspicious_video.mp4',
    mime_type: 'video/mp4',
    file_size: 104857600,
    sha256: 'a7f3c2e9b4d1f8e6a5c3b2d1e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
    width: 1920,
    height: 1080,
    duration_seconds: 45.5,
  },
  job: {
    id: '770e8400-e29b-41d4-a716-446655440002',
    status: 'completed',
    pipeline_version: '1.0.0',
    detector_results: [
      { detector_name: 'frame_image_analysis', model_version: '1.0.0', label: 'synthetic_frames_detected', confidence: 0.81, processing_time_ms: 4500 },
      { detector_name: 'temporal_analyzer', model_version: '1.0.0', label: 'inconsistency_detected', confidence: 0.72, processing_time_ms: 3400 },
      { detector_name: 'sync_analyzer', model_version: '1.0.0', label: 'desync_detected', confidence: 0.68, processing_time_ms: 890 },
      { detector_name: 'scene_analyzer', model_version: '1.0.0', label: 'hard_cuts_detected', confidence: 0.91, processing_time_ms: 1200 },
    ]
  },
  investigation_id: '550e8400-e29b-41d4-a716-446655440000',
}

export function VideoAnalysis() {
  const { id } = useParams()
  const { media, job, investigation_id } = mockVideoResults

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
              <h1 className="text-display-md font-display text-white">Video Analysis</h1>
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

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid lg:grid-cols-3 gap-6">
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card variant="strong">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-heading-lg text-white">Video Preview</h2>
            </div>
            <div className="aspect-video bg-deep-900/50 rounded-xl flex items-center justify-center border border-deep-800">
              <div className="text-center text-deep-400">
                <Video className="w-16 h-16 mx-auto mb-4 text-deep-600" />
                <p className="text-body-lg">Video Preview</p>
                <p className="text-body-sm mt-2">1920 × 1080 • 45.5s • 100 MB</p>
                <p className="text-caption text-deep-500 mt-1">SHA-256: {media.sha256.slice(0, 16)}...</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card variant="strong">
            <h2 className="text-heading-lg text-white mb-4">Video Metadata</h2>
            <div className="space-y-3">
              <MetaRow label="Filename" value={media.original_filename} />
              <MetaRow label="Duration" value={`${media.duration_seconds}s`} />
              <MetaRow label="Resolution" value={`${media.width} × ${media.height}`} />
              <MetaRow label="File Size" value={formatBytes(media.file_size)} />
              <MetaRow label="MIME Type" value={media.mime_type} />
              <MetaRow label="SHA-256" value={media.sha256} monospace />
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="text-heading-lg text-white mb-4">Detector Results</h2>
        <div className="space-y-3">
          {job.detector_results.map((dr, i) => (
            <DetectorResultCard key={i} result={dr} />
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h2 className="text-heading-lg text-white mb-4">Frame Analysis</h2>
        <Card variant="glass">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 p-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <FrameThumbnail key={i} index={i} timestamp={i * 4} />
            ))}
          </div>
        </Card>
      </motion.div>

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
      <span className="text-body-sm font-medium text-white truncate max-w-[200px]">{value}</span>
    </div>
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
          <p className="text-body-sm text-deep-400 mb-2">
            {hasResult ? `Result: ${result.label}${confidence !== null ? ` (${confidence}%)` : ''}` : 'No result'}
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

function FrameThumbnail({ index, timestamp }: { index: number; timestamp: number }) {
  return (
    <div className="aspect-video bg-deep-900/50 rounded-lg flex flex-col items-center justify-center border border-deep-800">
      <Video className="w-8 h-8 text-deep-600 mb-2" />
      <span className="text-caption text-deep-400">Frame {index + 1}</span>
      <span className="text-caption text-deep-500">{timestamp}s</span>
    </div>
  )
}

import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Download, Zap, Video, ArrowLeft, RotateCcw } from 'lucide-react'
import { CircularProgress } from '@/components/ui/Progress'
import { cn, formatBytes } from '@/utils/cn'