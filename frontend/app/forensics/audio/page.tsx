import type { Metadata } from 'next';
import { AudioLines } from 'lucide-react';
import { ForensicCapabilityPage, type ForensicPageData } from '@/components/forensics/capability-page';

export const metadata: Metadata = { title: 'Audio Forensics', description: 'Spectral analysis, synthetic-speech indicators, splicing review, and evidence-aware transcription.' };

const data: ForensicPageData = {
  eyebrow: 'AUDIO FORENSICS', title: 'Listen to the signal. Question the source.', copy: 'Investigate WAV, MP3, M4A, and FLAC through spectral inspection, discontinuity analysis, synthetic-speech models, and content transcription kept separate from authenticity.', icon: AudioLines, visual: 'audio',
  question: 'What can the waveform reveal—and what can it not?',
  channels: [
    { title: 'Spectrogram inspection', text: 'Render frequency energy over time to expose discontinuities, unusual bands, and areas that warrant closer signal-level review.' },
    { title: 'Synthetic-speech indicators', text: 'Run a licensed, evaluated Wav2Vec2/XLS-R-compatible detector when configured. Keep model scores and limitations distinct from human review.' },
    { title: 'Splicing & silence patterns', text: 'Inspect abrupt spectral changes, silence boundaries, and noise-floor variation. Natural recording conditions can produce similar patterns.' },
    { title: 'Transcription as content', text: 'Use speech-to-text only to help investigators navigate what was said. A fluent transcript is not evidence that the speaker or voice is genuine.' },
  ],
  caution: 'Noise reduction, messaging-app codecs, microphone changes, room acoustics, and ordinary edits can create discontinuities. Speaker identity, emotional state, and legal authorship are outside the detector’s authority. No speaker-consistency claim is made without a validated implementation.',
  ready: ['Audio MIME and upload-size validation','Audio investigation, job status, and result contracts','Explicit separation between transcription and authenticity in the pipeline','Structured fields for spectrogram, splicing, and speech-model results'],
  configured: ['librosa and soundfile in the worker environment','Licensed and evaluated synthetic-speech detector revision','Whisper deployment when transcription is enabled'],
  planned: ['Actual spectrogram rendering and waveform playback','Spectral-flux and noise-floor discontinuity measurements','Speaker consistency and diarization','Independent robustness tests across codecs and unseen speech generators'],
};
export default function AudioForensicsPage() { return <ForensicCapabilityPage data={data} />; }
