import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, ArrowLeft, Download, RotateCcw, CheckCircle, AlertCircle, AlertTriangle, Info, Search, BarChart2, Layers, Shield, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge, SeverityBadge } from '@/components/ui/Badge'
import { Progress, StepProgress } from '@/components/ui/Progress'
import { cn, formatRelativeTime } from '@/utils/cn'

const mockFusion = {
  investigation_id: '550e8400-e29b-41d4-a716-446655440000',
  overall_assessment: 'manipulation_indicators',
  evidence_summary: {
    model: { count: 2, indicators: [
      { title: 'smaug_image_detector: synthetic', severity: 'critical', media_id: '660e8400...' },
      { title: 'audio_deepfake_detector: synthetic', severity: 'critical', media_id: '660e8400...' },
    ]},
    pixel: { count: 1, indicators: [
      { title: 'ela_analyzer: anomalies_detected', severity: 'high', media_id: '660e8400...' },
    ]},
    temporal: { count: 1, indicators: [
      { title: 'temporal_analyzer: inconsistency_detected', severity: 'high', media_id: '660e8400...' },
    ]},
    audio: { count: 1, indicators: [
      { title: 'splicing_analyzer: discontinuity_detected', severity: 'medium', media_id: '660e8400...' },
    ]},
    synchronization: { count: 1, indicators: [
      { title: 'sync_analyzer: desync_detected', severity: 'medium', media_id: '660e8400...' },
    ]},
    provenance: { count: 1, indicators: [
      { title: 'C2PA: not_found', severity: 'low', media_id: '660e8400...' },
    ]},
    metadata: { count: 1, indicators: [
      { title: 'exif_analyzer: inconsistent', severity: 'medium', media_id: '660e8400...' },
    ]},
  },
  contradictory_findings: [
    {
      type: 'synthetic_vs_authentic',
      media_id: '660e8400...',
      detector_1: 'smaug_image_detector',
      detector_2: 'alternative_detector',
      label_1: 'synthetic',
      label_2: 'authentic',
      confidence_1: 0.87,
      confidence_2: 0.78,
      description: 'Conflicting assessments: smaug_image_detector says synthetic (87%), alternative_detector says authentic (78%)'
    }
  ],
  recommendations: [
    'Forensic indicators suggest potential manipulation or synthetic generation.',
    'Seek original source media for comparison.',
    'Verify provenance through alternative channels.',
    'Consider expert forensic analysis for legal proceedings.',
    'Review AI-generated content detector results with awareness of model limitations.',
    'Examine pixel-level anomaly visualizations for localization of potential manipulations.',
    'Investigate metadata inconsistencies for signs of editing or stripping.',
    'Review temporal analysis for frame-level inconsistencies in video content.',
    'Analyze audio spectrograms and synthetic speech detection results.',
    'Verify audio-video synchronization for signs of tampering.',
    'Investigate contradictory detector results - consider model ensemble limitations.',
  ],
  generated_at: '2024-01-15T11:45:00Z',
}

const categoryConfig = {
  model: { icon: 'Brain', label: 'Model Evidence', color: 'violet' },
  pixel: { icon: 'Search', label: 'Pixel Evidence', color: 'electric' },
  metadata: { icon: 'FileText', label: 'Metadata Evidence', color: 'amber' },
  provenance: { icon: 'Shield', label: 'Provenance Evidence', color: 'emerald' },
  temporal: { icon: 'Clock', label: 'Temporal Evidence', color: 'violet' },
  audio: { icon: 'Mic', label: 'Audio Evidence', color: 'emerald' },
  synchronization: { icon: 'Layers', label: 'Sync Evidence', color: 'electric' },
  cross_media: { icon: 'BarChart2', label: 'Cross-Media', color: 'violet' },
}

export function EvidenceFusion() {
  const { id } = useParams()

  return (
    <div className="space-y-6 animate-in">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link to={`/investigations/${id}`} className="btn-ghost btn-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Investigation
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-display-md font-display text-white">Evidence Fusion</h1>
                <StatusBadge status={mockFusion.overall_assessment} />
              </div>
              <p className="text-body-md text-deep-300">Cross-media evidence correlation and assessment</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to={`/investigations/${id}/report`}>
              <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                Download Report
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Overall Assessment */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
        <Card variant="strong">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-coral-500/20 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-coral-400" />
              </div>
              <div>
                <h2 className="text-heading-lg text-white">Overall Assessment</h2>
                <p className="text-body-md text-deep-300 mt-1">
                  <strong className="text-coral-400">Manipulation Indicators Detected</strong> — Multiple forensic signals across modalities warrant investigation.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-coral-400">3</p>
                <p className="text-caption text-deep-400">Critical/High</p>
              </div>
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-amber-400">2</p>
                <p className="text-caption text-deep-400">Medium</p>
              </div>
              <div className="text-center">
                <p className="text-display-sm font-display font-mono text-emerald-400">1</p>
                <p className="text-caption text-deep-400">Info/Low</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Evidence Summary */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-heading-lg text-white">Evidence Channels</h2>
          <Badge variant="primary" size="sm">7 Active Channels</Badge>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(mockFusion.evidence_summary).map(([category, data]) => (
            <EvidenceCategoryCard key={category} category={category} data={data} />
          ))}
        </div>
      </motion.div>

      {/* Contradictory Findings */}
      {mockFusion.contradictory_findings.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-heading-lg text-white">Contradictory Findings</h2>
            <Badge variant="warning" size="sm">{mockFusion.contradictory_findings.length} Conflicts</Badge>
          </div>
          <div className="space-y-3">
            {mockFusion.contradictory_findings.map((conflict, i) => (
              <Card key={i} variant="glass" className="border-coral-500/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-coral-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-coral-300 mb-1">{conflict.type.replace('_', ' ')}</p>
                    <p className="text-body-sm text-deep-300">{conflict.description}</p>
                    <div className="flex flex-wrap gap-2 mt-2 text-body-xs">
                      <Badge variant="danger" size="sm">{conflict.detector_1}: {conflict.label_1} ({Math.round(conflict.confidence_1 * 100)}%)</Badge>
                      <Badge variant="primary" size="sm">{conflict.detector_2}: {conflict.label_2} ({Math.round(conflict.confidence_2 * 100)}%)</Badge>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recommendations */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-6">
        <h2 className="text-heading-lg text-white mb-4">Recommendations</h2>
        <div className="space-y-2">
          {mockFusion.recommendations.map((rec, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-start gap-3 p-4 glass-panel-light rounded-xl">
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-body-sm text-deep-300">{rec}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Fusion Steps */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-6">
        <h2 className="text-heading-lg text-white mb-4">Fusion Pipeline</h2>
        <StepProgress
          steps={[
            { label: 'Collect Evidence', completed: true, description: 'Gather all detector results and provenance records' },
            { label: 'Normalize Scores', completed: true, description: 'Normalize detector outputs across channels' },
            { label: 'Identify Correlations', completed: true, description: 'Find correlated evidence across modalities' },
            { label: 'Detect Contradictions', completed: true, description: 'Identify conflicting detector results' },
            { label: 'Assess Overall', completed: true, description: 'Determine overall investigation assessment' },
            { label: 'Generate Recommendations', completed: true, description: 'Create actionable recommendations' },
          ]}
          orientation="vertical"
        />
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-6 pt-6 border-t border-glass-border">
        <div className="flex flex-wrap gap-3">
          <Link to={`/investigations/${mockFusion.investigation_id}/report`}>
            <Button leftIcon={<Download className="w-4 h-4" />}>Generate Full Report</Button>
          </Link>
          <Button variant="outline" leftIcon={<RotateCcw className="w-4 h-4" />}>Re-run Fusion</Button>
        </div>
      </motion.div>
    </div>
  )
}

function EvidenceCategoryCard({ category, data }: { category: string; data: { count: number; indicators: Array<{ title: string; severity: string; media_id: string }> } }) {
  const config = categoryConfig[category as keyof typeof categoryConfig] || { label: category, color: 'deep', icon: 'Search' }
  const Icon = (() => {
    switch (config.icon) {
      case 'Brain': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
      case 'Search': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      case 'FileText': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
      case 'Shield': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
      case 'Clock': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      case 'Mic': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h12m-4-4a5 5 0 01-5-5V5a2 2 0 012-2h6a2 2 0 012 2v2" /></svg>
      case 'BarChart2': return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" /></svg>
      default: return () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
    }
  })()

  return (
    <Card variant="interactive">
      <div className="flex items-start gap-3 mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', `bg-${config.color}-500/20`)}>
          <Icon className="w-5 h-5" style={{ color: `var(--tw-bg-opacity)` }} />
        </div>
        <div className="flex-1">
          <h3 className="text-heading-sm text-white">{config.label}</h3>
          <p className="text-body-xs text-deep-400">{data.count} indicator{data.count !== 1 ? 's' : ''}</p>
        </div>
      </div>
      <div className="space-y-2">
        {data.indicators.map((indicator, i) => (
          <div key={i} className="flex items-center justify-between p-3 glass-panel-light rounded-lg">
            <div className="flex-1 min-w-0">
              <p className="text-body-sm text-white truncate">{indicator.title}</p>
              <p className="text-body-xs text-deep-500 truncate">{indicator.media_id}...</p>
            </div>
            <SeverityBadge severity={indicator.severity} />
          </div>
        ))}
      </div>
    </Card>
  )
}

import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Download, Zap, ArrowLeft, RotateCcw, AlertTriangle, Brain, Search, Clock, Mic, Layers, Shield, FileText, BarChart2, AlertCircle, CheckCircle } from 'lucide-react'