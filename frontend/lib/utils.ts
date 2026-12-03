import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function relativeTime(value: string): string {
  const date = new Date(value);
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  if (Number.isNaN(seconds)) return 'Unknown';
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const ranges: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  for (const [unit, divisor] of ranges) {
    if (Math.abs(seconds) >= divisor) return formatter.format(Math.round(seconds / divisor), unit);
  }
  return 'just now';
}

export function shortHash(hash: string, length = 12): string {
  if (hash.length <= length * 2 + 1) return hash;
  return `${hash.slice(0, length)}…${hash.slice(-6)}`;
}

export const MEDIA_LIMITS = {
  image: 50 * 1024 * 1024,
  video: 500 * 1024 * 1024,
  audio: 100 * 1024 * 1024,
} as const;

export const MEDIA_ACCEPT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/webm': ['.webm'],
  'audio/wav': ['.wav', '.wave'],
  'audio/x-wav': ['.wav'],
  'audio/mpeg': ['.mp3'],
  'audio/mp4': ['.m4a'],
  'audio/flac': ['.flac'],
  'audio/x-flac': ['.flac'],
};

export type MediaKind = keyof typeof MEDIA_LIMITS;

export function mediaKindFromMime(mime: string): MediaKind | null {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return null;
}

export function validateMedia(file: File): { valid: true; kind: MediaKind } | { valid: false; error: string } {
  const kind = mediaKindFromMime(file.type);
  if (!kind) return { valid: false, error: 'Choose a supported image, video, or audio file.' };
  const allowedMimes = Object.keys(MEDIA_ACCEPT);
  if (!allowedMimes.includes(file.type)) {
    return { valid: false, error: `${file.type || 'This format'} is not supported by the investigation API.` };
  }
  if (file.size === 0) return { valid: false, error: 'The selected file is empty.' };
  if (file.size > MEDIA_LIMITS[kind]) {
    return { valid: false, error: `${kind[0].toUpperCase() + kind.slice(1)} files must be ${formatBytes(MEDIA_LIMITS[kind])} or smaller.` };
  }
  return { valid: true, kind };
}
