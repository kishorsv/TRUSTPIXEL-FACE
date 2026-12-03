import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  Shield,
  Search,
  Brain,
  FileText,
  Lock,
  ArrowRight,
  Check,
  X,
  Eye,
  Mic,
  Video,
  Image,
  Layers,
  Globe,
  Users,
  Award,
  Terminal,
  BarChart,
  ShieldCheck,
  Clock,
  Download,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const features = [
  {
    icon: Image,
    title: 'Image Forensics',
    description: 'Pixel-level manipulation analysis, ELA, AI-generated detection, EXIF forensics, and C2PA provenance verification.',
    capabilities: ['Metadata extraction', 'Error Level Analysis', 'AI-generated classification', 'Pixel anomaly visualization', 'C2PA credential inspection'],
  },
  {
    icon: Video,
    title: 'Video Forensics',
    description: 'Frame sampling, temporal inconsistency detection, audio-video synchronization checks, and scene transition analysis.',
    capabilities: ['Frame-level investigation', 'Temporal analysis', 'A/V sync verification', 'Face-region analysis', 'Scene transition detection'],
  },
  {
    icon: Mic,
    title: 'Audio Forensics',
    description: 'Spectrogram generation, synthetic speech detection, voice manipulation indicators, and audio splicing analysis.',
    capabilities: ['Spectrogram analysis', 'Synthetic speech detection', 'Splicing detection', 'Speaker consistency', 'Transcription (not authenticity)'],
  },
];

const principles = [
  {
    icon: ShieldCheck,
    title: 'Evidence Over Assertion',
    description: 'Never claim authenticity because a detector found nothing. Distinguish manipulation evidence, synthetic signals, provenance, inconclusive findings, and technical limitations.',
  },
  {
    icon: Layers,
    title: 'Multimodal Fusion',
    description: 'Cross-media intelligence correlates image, video, and audio findings. Detect synchronization anomalies and compare evidence across modalities in one unified investigation.',
  },
  {
    icon: Lock,
    title: 'Evidence Integrity',
    description: 'SHA-256 fingerprinting on every upload. Private storage with signed URLs. Immutable original-file workflow. Complete audit trail with model version tracking.',
  },
  {
    icon: Brain,
    title: 'Explainable AI',
    description: 'Gemini-powered investigation assistant explains findings using only supplied evidence. Never invents detector outputs. Never overrides raw model results.',
  },
];

const stats = [
  { value: '3', label: 'Investigation Engines', icon: Search },
  { value: '7', label: 'Evidence Channels', icon: Layers },
  { value: '4', label: 'Outcome Types', icon: Award },
  { value: '100%', label: 'Audit Trail', icon: ShieldCheck },
];

const techStack = [
  { name: 'React 18 + TypeScript', category: 'Frontend' },
  { name: 'FastAPI + Python 3.11', category: 'Backend' },
  { name: 'PostgreSQL + Supabase', category: 'Database' },
  { name: 'PyTorch + OpenCV', category: 'Computer Vision' },
  { name: 'FFmpeg + librosa', category: 'Media Processing' },
  { name: 'Gemini API', category: 'AI Orchestration' },
  { name: 'C2PA / c2patool', category: 'Provenance' },
  { name: 'Celery + Redis', category: 'Job Queue' },
];

const userTypes = [
  { icon: Users, title: 'Journalists & Fact-Checkers', description: 'Verify media authenticity before publication' },
  { icon: Shield, title: 'Cybersecurity Teams', description: 'Investigate social engineering and disinformation campaigns' },
  { icon: Globe, title: 'Media Organizations', description: 'Maintain editorial standards and provenance chains' },
  { icon: Award, title: 'Researchers', description: 'Study synthetic media detection and forensic methodologies' },
  { icon: Terminal, title: 'Digital Investigators', description: 'Forensic analysis for legal and intelligence purposes' },
  { icon: BarChart, title: 'Platform Trust & Safety', description: 'Automated screening at scale with human-in-the-loop' },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-midnight-950">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-electric-500/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-electric-500/3 to-violet-500/3 rounded-full blur-3xl" />
      </div>

      {/* Navigation */}
      <header className="relative z-10 fixed top-0 left-0 right-0 glass-panel-dark border-b border-glass-border backdrop-blur-xl">
        <nav className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" aria-label="TRUSTPIXEL Home">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center shadow-glow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-display-sm font-display text-white hidden sm:block">TRUSTPIXEL</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="#features" className="text-body-sm text-deep-300 hover:text-white transition-colors">Capabilities</Link>
            <Link to="#principles" className="text-body-sm text-deep-300 hover:text-white transition-colors">Principles</Link>
            <Link to="#tech" className="text-body-sm text-deep-300 hover:text-white transition-colors">Technology</Link>
            <Link to="#users" className="text-body-sm text-deep-300 hover:text-white transition-colors">Users</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden sm:block btn-ghost">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary">
              <span className="hidden sm:inline">Start Investigation</span>
              <span className="sm:hidden">Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-electric-500/10 border border-electric-500/20 rounded-full mb-6"
              >
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-caption text-electric-400 font-medium">International Hackathon Prototype — AI + Cybersecurity</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-display-xl font-display text-white mb-6"
              >
                Don{' '}
                <span className="text-gradient-primary">Just See It.</span>{' '}
                <br />
                Verify It.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-body-lg text-deep-300 mb-8 max-w-xl"
              >
                TRUSTPIXEL is a multimodal digital forensics platform that investigates the authenticity, integrity, and provenance of digital media. Three engines. Seven evidence channels. One evidence graph.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap gap-4"
              >
                <Link to="/register">
                  <Button size="lg" leftIcon={<Zap className="w-5 h-5" />}>
                    Start Investigation
                  </Button>
                </Link>
                <Button variant="outline" size="lg" leftIcon={<ExternalLink className="w-5 h-5" />}>
                  View Documentation
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10 flex flex-wrap items-center gap-6 text-body-sm text-deep-400"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="success" dot>SHA-256 Fingerprinting</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="info" dot>C2PA Verification</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="primary" dot>Private Storage</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="warning" dot>Explainable AI</Badge>
                </div>
              </motion.div>
            </div>

            {/* Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <div className="glass-panel-strong rounded-2xl border border-glass-border overflow-hidden shadow-glow-lg">
                {/* Mock investigation dashboard */}
                <div className="p-4 border-b border-glass-border flex items-center gap-3 bg-deep-900/50">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-coral-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <div className="flex-1 text-center text-caption text-deep-500 font-mono">
                    investigation-7x9k2m · video · processing
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {/* Progress steps */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-heading-sm text-white">Evidence Fusion Pipeline</span>
                      <span className="text-body-sm font-mono text-electric-400">67%</span>
                    </div>
                    <div className="h-2 bg-deep-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-electric-500 to-violet-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: '67%' }}
                        transition={{ delay: 0.5, duration: 1 }}
                      />
                    </div>
                  </div>

                  {/* Step indicators */}
                  <div className="space-y-3">
                    {[
                      { label: 'File Validation', status: 'completed', icon: Check },
                      { label: 'SHA-256 Calculation', status: 'completed', icon: Check },
                      { label: 'Frame Extraction', status: 'completed', icon: Check },
                      { label: 'Image Detection', status: 'processing', icon: null },
                      { label: 'Audio Analysis', status: 'queued', icon: null },
                      { label: 'Temporal Analysis', status: 'queued', icon: null },
                      { label: 'Evidence Fusion', status: 'queued', icon: null },
                      { label: 'Report Generation', status: 'queued', icon: null },
                    ].map((step, i) => (
                      <motion.div
                        key={step.label}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.05 }}
                        className="flex items-center gap-3 text-body-sm"
                      >
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0',
                          step.status === 'completed' && 'bg-emerald-500',
                          step.status === 'processing' && 'bg-electric-500 animate-pulse',
                          step.status === 'queued' && 'bg-deep-700'
                        )}>
                          {step.icon && <step.icon className="w-3.5 h-3.5 text-white" />}
                          {step.status === 'processing' && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                        </div>
                        <span className={cn(
                          step.status === 'completed' && 'text-deep-300',
                          step.status === 'processing' && 'text-electric-400 font-medium',
                          step.status === 'queued' && 'text-deep-500'
                        )}>
                          {step.label}
                        </span>
                        <span className={cn('ml-auto text-caption font-mono',
                          step.status === 'completed' && 'text-emerald-400',
                          step.status === 'processing' && 'text-electric-400',
                          step.status === 'queued' && 'text-deep-500'
                        )}>
                          {step.status === 'completed' ? '✓' : step.status === 'processing' ? '...' : '—'}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Evidence preview */}
                  <div className="pt-4 border-t border-glass-border">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-heading-sm text-white">Detected Signals</span>
                      <Badge variant="primary">3 Active</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Synthetic Media', value: '0.87', type: 'warning' },
                        { label: 'Metadata Anomaly', value: '0.42', type: 'info' },
                        { label: 'Provenance', value: 'None', type: 'neutral' },
                      ].map((signal) => (
                        <motion.div
                          key={signal.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.8 }}
                          className="glass-panel-light p-3 rounded-xl text-center"
                        >
                          <p className="text-caption text-deep-400">{signal.label}</p>
                          <p className={cn('text-display-sm font-display font-mono mt-1',
                            signal.type === 'warning' && 'text-coral-400',
                            signal.type === 'info' && 'text-amber-400',
                            signal.type === 'neutral' && 'text-deep-400'
                          )}>
                            {signal.value}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="absolute -top-4 -right-4 w-64 glass-panel rounded-xl p-4 shadow-glass border border-glass-border"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-caption text-deep-400">Evidence Integrity</p>
                    <p className="text-body-sm font-medium text-white">Verified</p>
                  </div>
                </div>
                <div className="text-body-xs text-deep-400 space-y-1">
                  <p>SHA-256: a7f3...9k2m</p>
                  <p>Pipeline: v1.2.0</p>
                  <p>Models: 4/4 loaded</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute bottom-4 -left-4 w-64 glass-panel rounded-xl p-4 shadow-glass border border-glass-border"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-electric-400" />
                  </div>
                  <div>
                    <p className="text-caption text-deep-400">AI Orchestration</p>
                    <p className="text-body-sm font-medium text-white">Gemini 1.5 Pro</p>
                  </div>
                </div>
                <div className="text-body-xs text-deep-400 space-y-1">
                  <p>Explaining findings...</p>
                  <p>No evidence fabrication</p>
                  <p>Structured JSON output</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 py-16 px-4 lg:px-8 border-y border-glass-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center lg:text-left"
              >
                <div className="w-12 h-12 mx-auto lg:mx-0 mb-4 rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-electric-400" />
                </div>
                <p className="text-display-lg font-display text-white">{stat.value}</p>
                <p className="text-body-sm text-deep-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-20 lg:py-28 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="primary" className="mb-4">Three Investigation Engines</Badge>
            <h2 className="text-display-lg font-display text-white mb-4">Multimodal Forensic Analysis</h2>
            <p className="text-body-lg text-deep-300 max-w-2xl mx-auto">
              Each engine provides specialized detection capabilities. The Evidence Fusion Engine correlates findings across all modalities for a unified investigation.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full" variant="interactive">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-electric-400" />
                  </div>
                  <h3 className="text-heading-lg text-white mb-2">{feature.title}</h3>
                  <p className="text-body-md text-deep-300 mb-4">{feature.description}</p>
                  <div className="space-y-2">
                    {feature.capabilities.map((cap) => (
                      <div key={cap} className="flex items-center gap-2 text-body-sm text-deep-400">
                        <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section id="principles" className="relative z-10 py-20 lg:py-28 px-4 lg:px-8 bg-deep-950/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="info" className="mb-4">Core Product Principles</Badge>
            <h2 className="text-display-lg font-display text-white mb-4">Built for Credible Forensics</h2>
            <p className="text-body-lg text-deep-300 max-w-2xl mx-auto">
              TRUSTPIXEL follows strict principles that distinguish it from simple classification tools. These principles ensure every investigation is defensible, transparent, and scientifically sound.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {principles.map((principle, i) => (
              <motion.div
                key={principle.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full" variant="interactive">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 flex items-center justify-center mb-4">
                    <principle.icon className="w-6 h-6 text-electric-400" />
                  </div>
                  <h3 className="text-heading-lg text-white mb-2">{principle.title}</h3>
                  <p className="text-body-md text-deep-300">{principle.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section id="tech" className="relative z-10 py-20 lg:py-28 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge variant="neutral" className="mb-4">Technology Stack</Badge>
            <h2 className="text-display-lg font-display text-white mb-4">Engineered for Production</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="text-center p-6" variant="glass">
                  <p className="text-heading-sm text-white">{tech.name}</p>
                  <p className="text-caption text-electric-400 mt-1 font-medium">{tech.category}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Users */}
      <section id="users" className="relative z-10 py-20 lg:py-28 px-4 lg:px-8 bg-deep-950/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge variant="warning" className="mb-4">Primary Users</Badge>
            <h2 className="text-display-lg font-display text-white mb-4">Built for Investigators</h2>
            <p className="text-body-lg text-deep-300 max-w-2xl mx-auto">
              TRUSTPIXEL serves professionals who need rigorous, evidence-based media authentication — not just a confidence score.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userTypes.map((user, i) => (
              <motion.div
                key={user.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full" variant="interactive">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 flex items-center justify-center mb-4">
                    <user.icon className="w-6 h-6 text-electric-400" />
                  </div>
                  <h3 className="text-heading-md text-white mb-2">{user.title}</h3>
                  <p className="text-body-sm text-deep-400">{user.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-20 lg:py-28 px-4 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="glass-panel-strong rounded-3xl p-8 lg:p-12 border border-glass-borderStrong shadow-glow-lg relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-electric-500/5 to-violet-500/5" />
              <div className="relative z-10">
                <Badge variant="primary" className="mb-4 inline-block">Ready to Investigate?</Badge>
                <h2 className="text-display-lg font-display text-white mb-4">
                  Start Your First Investigation
                </h2>
                <p className="text-body-lg text-deep-300 mb-8 max-w-xl mx-auto">
                  Upload an image, video, or audio file and see TRUSTPIXEL's multimodal forensic analysis in action.
                  Free for hackathon evaluation.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/register">
                    <Button size="lg" leftIcon={<Zap className="w-5 h-5" />} className="w-full sm:w-auto">
                      Create Free Account
                    </Button>
                  </Link>
                  <Button variant="outline" size="lg" leftIcon={<Download className="w-5 h-5" />} className="w-full sm:w-auto">
                    View API Docs
                  </Button>
                </div>
                <p className="mt-6 text-body-sm text-deep-500">
                  No credit card required · 30-day trial · Cancel anytime
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 lg:px-8 border-t border-glass-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-display-sm font-display text-white">TRUSTPIXEL</span>
              </Link>
              <p className="text-body-md text-deep-400 max-w-sm">
                Multimodal Digital Forensics & Media Authenticity Intelligence.
                Don't Just See It. Verify It.
              </p>
            </div>
            <div>
              <h4 className="text-heading-sm text-white mb-4">Product</h4>
              <ul className="space-y-2 text-body-sm text-deep-400">
                <li><Link to="#" className="hover:text-white transition-colors">Image Forensics</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Video Forensics</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Audio Forensics</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Evidence Fusion</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">C2PA Verification</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-heading-sm text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-body-sm text-deep-400">
                <li><Link to="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">API Reference</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Model Transparency</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Security</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-glass-border flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-deep-500">
              © 2026 TRUSTPIXEL. International Hackathon Prototype.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-deep-400 hover:text-white transition-colors" aria-label="GitHub">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              </a>
              <a href="#" className="text-deep-400 hover:text-white transition-colors" aria-label="Twitter">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
              </a>
              <a href="#" className="text-deep-400 hover:text-white transition-colors" aria-label="LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}