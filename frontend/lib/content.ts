import { AudioLines, FileSearch, Files, Image, ScanSearch, Video, type LucideIcon } from 'lucide-react';

export type NavItem = { label: string; href: string };

export const publicNavigation: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Platform', href: '/platform' },
  { label: 'Image Forensics', href: '/forensics/image' },
  { label: 'Video Intelligence', href: '/forensics/video' },
  { label: 'Audio Forensics', href: '/forensics/audio' },
  { label: 'Technology', href: '/technology' },
  { label: 'About', href: '/about' },
];

export type Capability = {
  title: string;
  eyebrow: string;
  description: string;
  detail: string;
  href: string;
  icon: LucideIcon;
  tone: 'blue' | 'cyan' | 'violet';
  visual: 'image' | 'video' | 'audio' | 'fusion' | 'report';
};

export const capabilities: Capability[] = [
  {
    title: 'Image Forensics',
    eyebrow: 'PIXEL + PROVENANCE',
    description: 'Inspect metadata, manipulation signals, and synthetic-image indicators without turning one score into a verdict.',
    detail: 'EXIF · ELA · AI-image signals · C2PA',
    href: '/forensics/image',
    icon: Image,
    tone: 'blue',
    visual: 'image',
  },
  {
    title: 'Video Intelligence',
    eyebrow: 'FRAMES + TIME',
    description: 'Review timestamped frames and temporal evidence across the life of a video, with uncertainty kept visible.',
    detail: 'Frame sampling · Temporal review · A/V sync',
    href: '/forensics/video',
    icon: Video,
    tone: 'cyan',
    visual: 'video',
  },
  {
    title: 'Audio Forensics',
    eyebrow: 'SIGNAL + SPEECH',
    description: 'Inspect spectrograms, discontinuities, and synthetic-speech indicators while keeping transcription separate from authenticity.',
    detail: 'Spectral analysis · Splicing · Voice models',
    href: '/forensics/audio',
    icon: AudioLines,
    tone: 'violet',
    visual: 'audio',
  },
  {
    title: 'Evidence Fusion',
    eyebrow: 'CORRELATE + CHALLENGE',
    description: 'Bring independent findings together, surface contradictions, and preserve an honest inconclusive outcome.',
    detail: 'Cross-media evidence · Contradictions · Limitations',
    href: '/platform#fusion',
    icon: ScanSearch,
    tone: 'blue',
    visual: 'fusion',
  },
  {
    title: 'Forensic Reports',
    eyebrow: 'TRACE + EXPORT',
    description: 'Trace every observation to its source media, detector version, evidence ID, and integrity fingerprint.',
    detail: 'Evidence timeline · Audit trail · HTML/JSON export',
    href: '/platform#reports',
    icon: Files,
    tone: 'cyan',
    visual: 'report',
  },
];

export const workflow = [
  {
    number: '01',
    title: 'Seal the original',
    text: 'The uploaded file is validated, fingerprinted with SHA-256, and stored privately. The original is never overwritten.',
    icon: FileSearch,
  },
  {
    number: '02',
    title: 'Inspect independent signals',
    text: 'Metadata, media-specific analysis, and available provenance checks remain separate so their limits stay understandable.',
    icon: ScanSearch,
  },
  {
    number: '03',
    title: 'Fuse without hiding doubt',
    text: 'TRUSTPIXEL correlates applicable evidence, records contradictions, and can return inconclusive instead of forcing a label.',
    icon: Files,
  },
];
