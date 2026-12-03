import type { Metadata } from 'next';
import { Video } from 'lucide-react';
import { ForensicCapabilityPage, type ForensicPageData } from '@/components/forensics/capability-page';

export const metadata: Metadata = { title: 'Video Intelligence', description: 'Timestamped video frames, temporal evidence, audio-video synchronization, and provenance.' };

const data: ForensicPageData = {
  eyebrow: 'VIDEO INTELLIGENCE', title: 'A video is a sequence. Investigate it that way.', copy: 'Inspect MP4, MOV, and WebM media through timestamped frame sampling, modality-specific analysis, temporal checks, and audio-video evidence.', icon: Video, visual: 'video',
  question: 'What changes when evidence moves through time?',
  channels: [
    { title: 'Timestamped frame evidence', text: 'Decode representative frames with their source timestamps so image findings can be compared across the video instead of collapsed into one unsupported score.' },
    { title: 'Temporal consistency', text: 'Evaluate frame-to-frame continuity, motion, and transitions when a suitable validated temporal model is available. Record exactly which timestamps produced a signal.' },
    { title: 'Audio-video synchronization', text: 'Compare the associated audio and video timelines. A timing anomaly may support further investigation but does not independently prove tampering.' },
    { title: 'Provenance across the asset', text: 'Keep container metadata, source fingerprint, analysis jobs, and C2PA results attached to the same media asset and investigation history.' },
  ],
  caution: 'Variable frame rates, editing cuts, re-encoding, camera stabilization, and streaming artifacts can produce unusual temporal patterns. No all-purpose “real video” detector is claimed. The current video pipeline contains documented integration points, not fabricated temporal results.',
  ready: ['Video format and upload-size validation','Video investigation and analysis-job API contracts','Pipeline placeholders that return no unsupported authenticity label','Report structure for timestamped evidence'],
  configured: ['FFmpeg available to the worker environment','Validated frame-level image detector','Celery and Redis for longer video jobs'],
  planned: ['Production frame extraction and timestamped thumbnails','Trained and evaluated temporal consistency classifier','Face-region tracking and A/V offset measurement','Scene-transition and cross-media comparison visualizations'],
};
export default function VideoForensicsPage() { return <ForensicCapabilityPage data={data} />; }
