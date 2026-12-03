import { useState, useCallback } from 'react'
import { mediaApi } from '@/services/api'
import { getMediaType, formatBytes } from '@/utils/cn'
import { toast } from '@/components/ui/Toast'

interface UploadState {
  file: File | null
  progress: number
  status: 'idle' | 'uploading' | 'success' | 'error'
  error: string | null
  mediaId: string | null
}

export function useMediaUpload(investigationId: string | null) {
  const [state, setState] = useState<UploadState>({
    file: null,
    progress: 0,
    status: 'idle',
    error: null,
    mediaId: null,
  })

  const reset = useCallback(() => {
    setState({
      file: null,
      progress: 0,
      status: 'idle',
      error: null,
      mediaId: null,
    })
  }, [])

  const setFile = useCallback((file: File | null) => {
    setState(prev => ({
      ...prev,
      file,
      status: 'idle',
      error: null,
      mediaId: null,
    }))
  }, [])

  const upload = useCallback(async () => {
    if (!state.file || !investigationId) {
      toast.error('Upload failed', 'No file or investigation selected')
      return
    }

    setState(prev => ({ ...prev, status: 'uploading', progress: 0, error: null }))

    try {
      const response = await mediaApi.upload(state.file, investigationId, (progress) => {
        setState(prev => ({ ...prev, progress }))
      })

      setState(prev => ({
        ...prev,
        status: 'success',
        progress: 100,
        mediaId: response.data.media_id,
      }))

      toast.success('Upload complete', `${state.file.name} (${formatBytes(state.file.size)}) uploaded`)
      return response.data
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed'
      setState(prev => ({ ...prev, status: 'error', error: message }))
      toast.error('Upload failed', message)
      throw error
    }
  }, [state.file, investigationId])

  const validateFile = useCallback((file: File): { valid: boolean; error?: string } => {
    const mediaType = getMediaType(file)
    
    if (mediaType === 'unknown') {
      return { valid: false, error: 'Unsupported file type' }
    }

    // Size limits
    const limits = {
      image: 50 * 1024 * 1024, // 50 MB
      video: 500 * 1024 * 1024, // 500 MB
      audio: 100 * 1024 * 1024, // 100 MB
    }

    if (file.size > limits[mediaType]) {
      return { valid: false, error: `File too large. Max size for ${mediaType}: ${formatBytes(limits[mediaType])}` }
    }

    return { valid: true }
  }, [])

  return {
    ...state,
    reset,
    setFile,
    upload,
    validateFile,
    mediaType: state.file ? getMediaType(state.file) : null,
  }
}