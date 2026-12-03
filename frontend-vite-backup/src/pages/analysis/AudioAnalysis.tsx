import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Mic, ArrowLeft, Download, RotateCcw, Play, Pause, Volume2, VolumeX, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Progress, CircularProgress } from '@/components/ui/Progress'
import { cn, formatBytes } from '@/utils/cn'

const mockAudioResults = {
  media: {
    id: '660e8400-e29b-41d4-a716-446655440001',
    original_filename: 'suspicious_audio.wav',
    mime_type: 'audio/wav',
    file_size: 5242880,
    sha256: 'a7f3c2e9b4d1f8e6a5c3b2d1e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
    duration_seconds: 30.5,
  },
  job: {
    id: '770e8400-e29b-41d4-a716-446655440002',
    status: 'completed',
    pipeline_version: '1.0.0',
    detector_results: [
      { detector_name: 'spectrogram_analyzer', model_version: '1.0.0', label: 'anomalies_detected', confidence: 0.68, processing_time_ms: 890 },
      { detector_name: 'audio_deepfake_detector', model_version: '1.0.0', label: 'synthetic', confidence: 0.89, processing_time_ms: 1250 },
      { detector_name: 'splicing_analyzer', model_version: '1.0.0', label: 'discontinuity_detected', confidence: 0.74, processing_time_ms: 560 },
      { detector_name: 'silence_noise_analyzer', model_version: '1.0.0', label: 'noise_floor_change', confidence: 0.62, processing_time_ms: 340 },
      { detector_name: 'whisper_transcription', model_version: 'large-v3', label: 'transcribed', confidence: 0.95, processing_time_ms: 2100 },
    ]
  },
  investigation_id: '550e8400-e29b-41d4-a716-446655440000',
}

export function AudioAnalysis() {
  const { id } = useParams()
  const { media, job, investigation_id } = mockAudioResults
  const [isPlaying, setIsPlaying] = useState(false)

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
              <h1 className="text-display-md font-display text-white">Audio Analysis</h1>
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
            <h2 className="text-heading-lg text-white mb-4">Audio Player & Visualization</h2>
            <div className="bg-deep-900/50 rounded-xl border border-deep-800 p-6">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 rounded-full bg-electric-600 flex items-center justify-center text-white hover:bg-electric-500 transition-colors"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </button>
                <div className="flex-1">
                  <div className="h-2 bg-deep-800 rounded-full overflow-hidden">
                    <div className="h-full bg-electric-600 rounded-full" style={{ width: isPlaying ? '45%' : '0%' }} />
                  </div>
                  <div className="flex justify-between text-body-xs text-deep-500 mt-1">
                    <span>0:00</span>
                    <span>{formatDuration(media.duration_seconds)}</span>
                  </div>
                </div>
                <button className="w-10 h-10 rounded-full bg-deep-800 flex items-center justify-center text-white hover:bg-deep-700 transition-colors">
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <div className="h-32 bg-deep-900/50 rounded-lg flex items-end justify-around p-4">
                {Array.from({ length: 50 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-gradient-to-t from-electric-500 to-violet-500 rounded-t"
                    style={{ height: `${Math.max(10, Math.random() * 90)}%` }}
                  />
                ))}
              </div>
              <p className="text-caption text-deep-500 text-center mt-2">Waveform / Spectrogram Visualization</p>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card variant="strong">
            <h2 className="text-heading-lg text-white mb-4">Audio Metadata</h2>
            <div className="space-y-3">
              <MetaRow label="Filename" value={media.original_filename} />
              <MetaRow label="Duration" value={formatDuration(media.duration_seconds)} />
              <MetaRow label="File Size" value={formatBytes(media.file_size)} />
              <MetaRow label="MIME Type" value={media.mime_type} />
              <MetaRow label="SHA-256" value={media.sha256} monospace />
              <MetaRow label="Pipeline" value={job.pipeline_version} />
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
        <h2 className="text-heading-lg text-white mb-4">Transcription</h2>
        <Card variant="glass">
          <div className="p-4 bg-deep-900/30 rounded-lg border-l-4 border-electric-500">
            <p className="text-body-sm text-deep-300 italic">
              "This is a sample transcription of the audio content. In production, this would be generated by Whisper large-v3 model. Note: Transcription output is NOT evidence of voice authenticity. It only provides content."
            </p>
            <div className="flex items-center gap-2 mt-3 text-body-xs text-deep-500">
              <AlertCircle className="w-4 h-4" />
              <span>Transcription is for content reference only, not authenticity verification</span>
            </div>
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

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Download, Zap, Mic, ArrowLeft, RotateCcw, Play, Pause, Volume2 } from 'lucide-react'
import { CircularProgress } from '@/components/ui/Progress'
import { useState } from 'react'