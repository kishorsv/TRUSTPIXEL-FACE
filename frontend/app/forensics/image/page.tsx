import type { Metadata } from 'next';
import { Image } from 'lucide-react';
import { ForensicCapabilityPage, type ForensicPageData } from '@/components/forensics/capability-page';

export const metadata: Metadata = { title: 'Image Forensics', description: 'Image metadata, manipulation signals, synthetic-image indicators, and provenance investigation.' };

const data: ForensicPageData = {
  eyebrow: 'IMAGE FORENSICS', title: 'Look past the pixels. Inspect the evidence.', copy: 'Investigate JPEG, PNG, and WebP files through metadata inspection, exploratory artifact analysis, synthetic-image models, and provenance verification.', icon: Image, visual: 'image',
  question: 'What can an image investigation examine?',
  channels: [
    { title: 'Metadata & EXIF', text: 'Extract available camera, software, timestamp, and GPS fields. Compare internal fields for inconsistencies without treating missing metadata as manipulation.' },
    { title: 'Error Level Analysis', text: 'Use recompression differences as an exploratory visualization. Ordinary editing and repeated saves can create similar patterns, so ELA is never standalone proof.' },
    { title: 'Synthetic-image signals', text: 'Run a validated image classifier when its model revision and deployment are configured. Preserve the label, raw score, model version, and known limitations.' },
    { title: 'Provenance & integrity', text: 'Calculate the file’s SHA-256 fingerprint and inspect supported C2PA credentials. Unknown provenance remains unknown—not evidence of fakery.' },
  ],
  caution: 'Compression, resizing, screenshots, social-media re-uploads, and normal editing can remove metadata or introduce artifacts. Conversely, a clean metadata record does not establish authenticity. Every finding needs its source and context.',
  ready: ['Image type and size validation before submission','SHA-256 integrity fingerprint returned by the API','EXIF extraction and basic inconsistency checks in the image pipeline','Private preview and media metadata API contracts'],
  configured: ['Smaug or another validated synthetic-image detector revision','c2patool for Content Credential verification','Private Supabase storage and background analysis workers'],
  planned: ['ELA heatmap rendering and downloadable overlays','Localized clone, inpainting, and splice region maps','Independent project benchmark and calibration report'],
};
export default function ImageForensicsPage() { return <ForensicCapabilityPage data={data} />; }
