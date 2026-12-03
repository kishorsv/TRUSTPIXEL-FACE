import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Upload, X, FileText, Video, Image, Mic, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useMediaUpload } from '@/hooks/useMediaUpload'
import { getMediaType, formatBytes } from '@/utils/cn'
import { cn } from '@/utils/cn'

const MEDIA_TYPES = [
  { type: 'image', icon: Image, label: 'Image', formats: ['JPG', 'PNG', 'WebP'], maxSize: '50 MB', color: 'violet' },
  { type: 'video', icon: Video, label: 'Video', formats: ['MP4', 'MOV', 'WebM'], maxSize: '500 MB', color: 'electric' },
  { type: 'audio', icon: Mic, label: 'Audio', formats: ['WAV', 'MP3', 'M4A', 'FLAC'], maxSize: '100 MB', color: 'emerald' },
] as const

export function NewInvestigation() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedMediaType, setSelectedMediaType] = useState<'image' | 'video' | 'audio'>('image')
  const [investigationId, setInvestigationId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const { file, progress, status, error, mediaId, setFile, upload, validateFile, mediaType, reset } = useMediaUpload(investigationId)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const validation = validateFile(acceptedFiles[0])
      if (!validation.valid) {
        alert(validation.error)
        return
      }
      setSelectedMediaType(acceptedFiles[0].type.startsWith('image/') ? 'image' : 
                           acceptedFiles[0].type.startsWith('video/') ? 'video' : 'audio')
      setFile(acceptedFiles[0])
    }
  }, [setFile, validateFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: {
    'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
    'video/*': ['.mp4', '.mov', '.webm'],
    'audio/*': ['.wav', '.mp3', '.m4a', '.flac'],
  }})

  const handleCreateInvestigation = async () => {
    if (!title.trim()) {
      alert('Please enter an investigation title')
      return
    }

    setIsCreating(true)
    try {
      const response = await fetch('/api/v1/investigations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ title, description }),
      })

      if (!response.ok) throw new Error('Failed to create investigation')
      const data = await response.json()
      setInvestigationId(data.id)
    } catch (err) {
      alert('Failed to create investigation: ' + (err instanceof Error ? err.message : 'Unknown error'))
      setIsCreating(false)
    }
  }

  const handleUpload = async () => {
    if (!file) return
    try {
      await upload()
      if (mediaId) {
        navigate(`/investigations/${investigationId}/${mediaType}`)
      }
    } catch (err) {
      // Error handled in hook
    }
  }

  return (
    <div className="min-h-screen bg-midnight-950" {...getRootProps()}>
      <input {...getInputProps()} />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto p-4 lg:p-8"
      >
        <div className="mb-8">
          <Link to="/dashboard" className="btn-ghost btn-sm mb-6 inline-flex">
            <RotateCcw className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-display-lg font-display text-white mb-2">New Investigation</h1>
          <p className="text-body-lg text-deep-300">Upload media and start forensic analysis</p>
        </div>

        {/* Step 1: Investigation Details */}
        <Card className="mb-6" variant="strong">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-electric-400" />
            </div>
            <div>
              <h2 className="text-heading-lg text-white">Investigation Details</h2>
              <p className="text-body-sm text-deep-400">Provide context for this investigation</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Investigation Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Suspicious Video Analysis - Case #2024-001"
                className="input"
                maxLength={500}
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of what you're investigating..."
                className="input min-h-[100px] resize-y"
                maxLength={5000}
              />
            </div>
          </div>

          <Button
            className="w-full mt-4"
            size="lg"
            loading={isCreating}
            onClick={handleCreateInvestigation}
            disabled={isCreating}
          >
              {isCreating ? 'Creating...' : 'Create Investigation'}
          </Button>
        </Card>

        {/* Step 2: Media Upload (only show after investigation created) */}
        {investigationId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="mb-6" variant="strong">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-electric-400" />
                </div>
                <div>
                  <h2 className="text-heading-lg text-white">Upload Media</h2>
                  <p className="text-body-sm text-deep-400">Select the media file to analyze</p>
                </div>
              </div>

              {/* Media Type Selector */}
              <div className="mb-6">
                <label className="label">Media Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {MEDIA_TYPES.map(({ type, icon: Icon, label, formats, maxSize, color }) => (
                    <button
                      key={type}
                      onClick={() => setSelectedMediaType(type)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all',
                        'flex flex-col items-center gap-2',
                        selectedMediaType === type
                          ? 'border-electric-500 bg-electric-500/10'
                          : 'border-deep-700 hover:border-deep-600'
                      )}
                    >
                      <Icon className={cn('w-6 h-6', `text-${color}-400`)} />
                      <span className="font-medium text-white">{label}</span>
                      <span className="text-caption text-deep-400">{formats.join(', ')}</span>
                      <span className="text-caption text-deep-500">Max: {maxSize}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Drop Zone */}
              <div
                className={cn(
                  'relative rounded-2xl border-2 border-dashed p-8 text-center transition-all',
                  isDragActive
                    ? 'border-electric-500 bg-electric-500/5'
                    : 'border-deep-700 hover:border-deep-600'
                )}
              >
                <input type="file" id="file-upload" hidden accept="image/*,video/*,audio/*" />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto text-deep-500 mb-4" />
                  <p className="text-body-lg text-deep-300 mb-2">
                    {isDragActive ? 'Drop the file here' : 'Drag & drop or click to select'}
                  </p>
                  <p className="text-body-sm text-deep-500">
                    Supported: JPG, PNG, WebP, MP4, MOV, WebM, WAV, MP3, M4A, FLAC
                  </p>
                </label>
              </div>

              {/* File Preview */}
              {file && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
                  <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${mediaType === 'image' ? 'violet' : mediaType === 'video' ? 'electric' : 'emerald'}-500/20`)}>
                      {mediaType === 'image' && <Image className="w-6 h-6" style={{ color: 'var(--tw-bg-opacity)' }} />}
                      {mediaType === 'video' && <Video className="w-6 h-6" style={{ color: 'var(--tw-bg-opacity)' }} />}
                      {mediaType === 'audio' && <Mic className="w-6 h-6" style={{ color: 'var(--tw-bg-opacity)' }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{file.name}</p>
                      <p className="text-body-sm text-deep-400">{formatBytes(file.size)} • {file.type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {status === 'uploading' && (
                        <div className="flex items-center gap-2 text-electric-400">
                          <div className="w-4 h-4 border-2 border-electric-500 border-t-transparent rounded-full animate-spin" />
                          <span className="text-body-sm">Uploading... {progress}%</span>
                        </div>
                      )}
                      {status === 'success' && (
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle className="w-5 h-5" />
                          <span className="text-body-sm">Ready to analyze</span>
                        </div>
                      )}
                      {status === 'error' && (
                        <div className="flex items-center gap-2 text-coral-400">
                          <AlertCircle className="w-5 h-5" />
                          <span className="text-body-sm">{error}</span>
                        </div>
                      )}
                      <button
                        onClick={() => { reset(); setFile(null); }}
                        className="btn-ghost btn-sm"
                        disabled={status === 'uploading'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Upload Button */}
              {file && status !== 'uploading' && (
                <Button
                  className="w-full mt-6"
                  size="lg"
                  loading={status === 'uploading'}
                  onClick={handleUpload}
                  disabled={!investigationId || status === 'uploading'}
                  leftIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {status === 'success' ? 'Start Analysis' : 'Upload & Analyze'}
                </Button>
              )}

              {error && (
                <div className="mt-4 p-4 bg-coral-500/10 border border-coral-500/30 rounded-xl text-coral-300">
                  <AlertCircle className="w-5 h-5 inline mr-2" />
                  {error}
                </div>
              )}
            </Card>
          )}
        </motion.div>
        )}

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: FileText, title: 'Comprehensive Analysis', desc: 'Pixel, temporal, and spectral analysis across all media types' },
            { icon: CheckCircle, title: 'Evidence-Based', desc: 'Every finding backed by detector outputs with confidence scores' },
            { icon: Zap, title: 'Explainable AI', desc: 'Gemini-powered summaries that never fabricate evidence' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}>
              <Card variant="glass" className="h-full">
                <div className="w-10 h-10 rounded-xl bg-electric-500/20 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-electric-400" />
                </div>
                <h3 className="text-heading-md text-white mb-2">{item.title}</h3>
                <p className="text-body-sm text-deep-400">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}