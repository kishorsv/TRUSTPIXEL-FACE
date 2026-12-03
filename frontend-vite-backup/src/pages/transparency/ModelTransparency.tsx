import { motion } from 'framer-motion'
import { Zap, Brain, Shield, AlertCircle, CheckCircle, Eye, Download, ExternalLink, BarChart, FileText, Clock, RotateCcw, Zap as ZapIcon } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, SeverityBadge } from '@/components/ui/Badge'
import { Progress, CircularProgress } from '@/components/ui/Progress'
import { Tabs, SimpleTabs } from '@/components/ui/Tabs'
import { cn, formatRelativeTime } from '@/utils/cn'

const mockModels = [
  {
    id: '1',
    name: 'smaug_image_detector',
    display_name: 'Smaug AI Image Detector',
    model_type: 'image_detector',
    version: '1.0.0',
    description: 'AI-generated image classification model. Detects synthetic images from various generators including Stable Diffusion, Midjourney, DALL-E.',
    source: 'huggingface',
    source_identifier: 'smaug-ai-image-detector',
    license: 'Apache-2.0',
    status: 'testing',
    config: { input_size: [224, 224], normalize: { mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225] }, threshold: 0.5 },
    metrics: { accuracy: 0.94, precision: 0.92, recall: 0.95, f1: 0.93, auc: 0.98, eer: 0.021, test_dataset: 'GenImage' },
    input_spec: { type: 'image', format: 'RGB', size: [224, 224], channels: 3 },
    output_spec: { type: 'classification', classes: ['authentic', 'synthetic'], format: 'probability' },
    limitations: [
      'Performance degrades on heavily compressed images (Q<50)',
      'Not tested on diffusion models released after 2024',
      'Partial manipulations covering <10% of pixels may be missed',
      'Higher false positive rate on artistic/abstract images',
    ],
    deployed_at: '2024-01-10T10:00:00Z',
  },
  {
    id: '2',
    name: 'tamarillo_voice_deepfake_guard',
    display_name: 'Tamarillo Voice Deepfake Guard',
    model_type: 'audio_detector',
    version: '1.0.0',
    description: 'Synthetic speech detection using fine-tuned Wav2Vec2/XLS-R. Apache-2.0 licensed. Detects TTS, voice conversion, and replay attacks.',
    source: 'huggingface',
    source_identifier: 'tamarillo/voice-deepfake-guard',
    license: 'Apache-2.0',
    status: 'testing',
    config: { sample_rate: 16000, max_length: 320000, threshold: 0.5 },
    metrics: { eer: 0.021, accuracy: 0.98, test_dataset: 'ASVspoof2019' },
    input_spec: { type: 'audio', format: 'mono', sample_rate: 16000, max_duration: 20 },
    output_spec: { type: 'classification', classes: ['bonafide', 'spoof'], format: 'probability' },
    limitations: [
      'Performance drops on audio shorter than 2 seconds',
      'Not tested on zero-shot TTS models (VALL-E, VoiceBox)',
      'Background noise above 20dB SNR reduces accuracy',
      'Non-English speech may have reduced accuracy',
    ],
    deployed_at: '2024-01-12T10:00:00Z',
  },
  {
    id: '3',
    name: 'whisper_transcription',
    display_name: 'Whisper Large-v3 Transcription',
    model_type: 'transcription',
    version: 'large-v3',
    description: 'Multilingual speech recognition. For content transcription only - NOT authenticity verification.',
    source: 'huggingface',
    source_identifier: 'openai/whisper-large-v3',
    license: 'MIT',
    status: 'active',
    config: { language: null, task: 'transcribe', beam_size: 5 },
    metrics: { wer_librispeech_clean: 0.021, wer_librispeech_other: 0.043 },
    input_spec: { type: 'audio', format: 'any', sample_rate: 16000 },
    output_spec: { type: 'text', format: 'transcript', languages: 'multilingual' },
    limitations: [
      'Transcription output is NOT evidence of voice authenticity',
      'May hallucinate in low-quality audio',
      'Speaker diarization not included',
      'Timestamps approximate',
    ],
    deployed_at: '2024-01-08T10:00:00Z',
  },
  {
    id: '4',
    name: 'ela_analyzer',
    display_name: 'Error Level Analysis',
    model_type: 'image_detector',
    version: '1.0.0',
    description: 'Error Level Analysis for detecting JPEG compression inconsistencies and potential manipulation areas.',
    source: 'local',
    source_identifier: 'opencv_pil',
    license: 'MIT',
    status: 'active',
    config: { quality: 90, scale_factor: 20 },
    metrics: {},
    input_spec: { type: 'image', format: 'JPEG' },
    output_spec: { type: 'visualization', format: 'heatmap' },
    limitations: [
      'Only works on JPEG images',
      'ELA artifacts can be caused by legitimate recompression',
      'Cannot distinguish manipulation from legitimate editing',
      'Results require expert interpretation',
    ],
    deployed_at: '2024-01-05T10:00:00Z',
  },
  {
    id: '5',
    name: 'exif_analyzer',
    display_name: 'EXIF Metadata Analyzer',
    model_type: 'image_detector',
    version: '1.0.0',
    description: 'Extracts and analyzes EXIF metadata for inconsistencies, editing software traces, and missing data.',
    source: 'local',
    source_identifier: 'exifread',
    license: 'MIT',
    status: 'active',
    config: {},
    metrics: {},
    input_spec: { type: 'image', format: 'any' },
    output_spec: { type: 'metadata', format: 'json' },
    limitations: [
      'Metadata can be stripped or modified without traces',
      'Absence of metadata is not evidence of manipulation',
      'Software tags can be spoofed',
      'GPS data often missing in social media uploads',
    ],
    deployed_at: '2024-01-05T10:00:00Z',
  },
]

const modelTypeConfig = {
  image_detector: { label: 'Image Detector', color: 'violet', icon: Brain },
  audio_detector: { label: 'Audio Detector', color: 'emerald', icon: Brain },
  transcription: { label: 'Transcription', color: 'amber', icon: FileText },
  video_temporal: { label: 'Video Temporal', color: 'electric', icon: Brain },
  face_detection: { label: 'Face Detection', color: 'violet', icon: Brain },
  other: { label: 'Other', color: 'deep', icon: Brain },
}

const statusConfig = {
  active: { label: 'Active', color: 'emerald' },
  testing: { label: 'Testing', color: 'amber' },
  deprecated: { label: 'Deprecated', color: 'coral' },
  archived: { label: 'Archived', color: 'deep' },
}

export function ModelTransparency() {
  return (
    <div className="space-y-6 animate-in max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-display-md font-display text-white">Model Transparency</h1>
            <p className="text-body-md text-deep-300">Complete documentation of all AI models, their capabilities, limitations, and evaluation results</p>
          </div>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Brain} label="Total Models" value={mockModels.length} />
        <StatCard icon={CheckCircle} label="Active" value={mockModels.filter(m => m.status === 'active').length} variant="success" />
        <StatCard icon={AlertCircle} label="Testing" value={mockModels.filter(m => m.status === 'testing').length} variant="warning" />
        <StatCard icon={Shield} label="Open Source" value={mockModels.filter(m => ['Apache-2.0', 'MIT'].includes(m.license)).length} variant="info" />
      </motion.div>

      {/* Model Cards */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="space-y-4">
          {mockModels.map((model, i) => (
            <motion.div key={model.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <ModelCard model={model} />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Methodology */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-8">
        <h2 className="text-heading-lg text-white mb-4">Evaluation Methodology</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: BarChart, title: 'Independent Test Sets', desc: 'No overlap with training data. Held-out generators for generalization testing.' },
            { icon: Shield, title: 'Multiple Datasets', desc: 'GenImage, FaceForensics++, ASVspoof, DFDC, and custom held-out sets.' },
            { icon: RotateCcw, title: 'Realistic Conditions', desc: 'JPEG compression, resize, noise, blur, and adversarial perturbations tested.' },
            { icon: Eye, title: 'Fairness Assessment', desc: 'Performance measured across gender, ethnicity, age, and lighting conditions.' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <Card variant="glass">
                <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5 text-electric-400" />
                </div>
                <h3 className="text-heading-sm text-white mb-1">{item.title}</h3>
                <p className="text-body-sm text-deep-400">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Principles */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-8">
        <h2 className="text-heading-lg text-white mb-4">Transparency Principles</h2>
        <div className="space-y-3">
          {[
            'Every model card includes: training data description, evaluation metrics, limitations, and intended use cases.',
            'Confidence scores are calibrated probabilities, not guarantees of correctness.',
            'Models are tested on unseen generators to assess generalization.',
            'Performance degradation under compression, resize, and noise is documented.',
            'Fairness metrics reported across demographic groups where applicable.',
            'All models have clearly stated limitations and "not intended for" use cases.',
            'Model versions are immutable; updates create new versions with full re-evaluation.',
            'Licensing verified for all models; no non-commercial models in production.',
          ].map((principle, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-start gap-3 p-4 glass-panel-light rounded-xl">
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-body-sm text-deep-300">{principle}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Not Intended Uses */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8">
        <h2 className="text-heading-lg text-white mb-4">Not Intended Uses</h2>
        <Card variant="strong" className="border-coral-500/30 bg-coral-500/5">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-coral-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-heading-md text-white mb-1">Important Limitations</h3>
              <p className="text-body-sm text-deep-400">These models are screening tools, not definitive arbiters of truth.</p>
            </div>
          </div>
          <ul className="space-y-2">
            {[
              'Legal evidence or court proceedings without expert forensic review',
              'Medical diagnosis or health-related decisions',
              'Identity verification or biometric authentication',
              'Hiring, employment, or credit decisions',
              'Content moderation without human-in-the-loop review',
              'Definitive proof of authenticity or manipulation',
              'Replacement for expert forensic analysis',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-body-sm text-deep-300">
                <AlertCircle className="w-5 h-5 text-coral-400 flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </motion.div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, variant = 'default' }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; variant?: 'default' | 'success' | 'warning' | 'info' }) {
  const variantColors = {
    default: 'from-electric-500 to-violet-500',
    success: 'from-emerald-500 to-emerald-400',
    warning: 'from-amber-500 to-amber-400',
    info: 'from-violet-500 to-violet-400',
  }
  return (
    <Card variant="glass">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-caption text-deep-400 mb-1">{label}</p>
          <p className="text-display-lg font-display text-white">{value}</p>
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-gradient-to-br ${variantColors[variant]}/20`)}>
          <Icon className="w-6 h-6" style={{ color: `var(--tw-gradient-from)` }} />
        </div>
      </div>
    </Card>
  )
}

function ModelCard({ model }: { model: typeof mockModels[0] }) {
  const typeConfig = modelTypeConfig[model.model_type as keyof typeof modelTypeConfig] || modelTypeConfig.other
  const statusCfg = statusConfig[model.status as keyof typeof statusConfig] || statusConfig.testing

  return (
    <Card variant="strong" className="overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0', `bg-${typeConfig.color}-500/20`)}>
              <typeConfig.icon className="w-7 h-7" style={{ color: `var(--tw-bg-opacity)` }} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-heading-lg text-white">{model.display_name}</h3>
                <Badge variant={statusCfg.color as any} size="sm">{statusCfg.label}</Badge>
                <Badge variant="neutral" size="sm">v{model.version}</Badge>
                <Badge variant="neutral" size="sm">{model.license}</Badge>
              </div>
              <p className="text-body-md text-deep-300 mb-3">{model.description}</p>
              <div className="flex flex-wrap gap-2 text-body-xs">
                <Badge variant="neutral" size="sm">Type: {typeConfig.label}</Badge>
                <Badge variant="neutral" size="sm">Source: {model.source}</Badge>
                <Badge variant="neutral" size="sm">v{model.version}</Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:ml-auto">
            {/* Metrics */}
            <div className="flex-1">
              <h4 className="text-heading-sm text-white mb-3">Evaluation Metrics</h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(model.metrics).map(([key, value]) => (
                  <MetricItem key={key} label={key.replace(/_/g, ' ')} value={typeof value === 'number' ? (value < 1 ? `${(value * 100).toFixed(1)}%` : value.toFixed(3)) : value} />
                ))}
              </div>
            </div>

            {/* Limitations */}
            <div className="flex-1">
              <h4 className="text-heading-sm text-white mb-3">Limitations</h4>
              <ul className="space-y-2">
                {model.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-2 text-body-xs text-deep-400">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="pt-6 border-t border-glass-border grid md:grid-cols-3 gap-6">
          <DetailSection title="Input Specification" data={model.input_spec} />
          <DetailSection title="Output Specification" data={model.output_spec} />
          <DetailSection title="Configuration" data={model.config} />
        </div>

        {/* Actions */}
        <div className="pt-6 border-t border-glass-border flex flex-wrap gap-3">
          <Button variant="outline" leftIcon={<Eye className="w-4 h-4" />}>View Full Card</Button>
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>Export JSON</Button>
          <Button variant="outline" leftIcon={<ExternalLink className="w-4 h-4" />}>Model Card</Button>
          <Button variant="outline" leftIcon={<RotateCcw className="w-4 h-4" />}>Re-evaluate</Button>
        </div>
      </div>
    </Card>
  )
}

function MetricItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass-panel-light p-3 rounded-xl">
      <p className="text-caption text-deep-400 mb-1">{label}</p>
      <p className="text-heading-sm font-display font-mono text-white">{value}</p>
    </div>
  )
}

function DetailSection({ title, data }: { title: string; data: Record<string, any> }) {
  return (
    <div className="glass-panel-light p-4 rounded-xl">
      <h4 className="text-heading-sm text-white mb-3">{title}</h4>
      <dl className="space-y-2">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex justify-between py-1 border-b border-deep-800/50 last:border-0">
            <dt className="text-body-xs text-deep-400 capitalize">{key.replace(/_/g, ' ')}</dt>
            <dd className="text-body-xs font-mono text-deep-300 text-right max-w-[150px] truncate">
              {typeof value === 'object' ? JSON.stringify(value) : value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

import { AlertCircle, Shield, Eye, RotateCcw, Brain, CheckCircle, BarChart, FileText, Clock } from 'lucide-react'