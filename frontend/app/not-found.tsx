import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import { PublicPageShell } from '@/components/site/public-page-shell';

export default function NotFound() {
  return <PublicPageShell footer={false}><div className="site-container flex min-h-[80vh] items-center justify-center py-32 text-center"><div><SearchX className="mx-auto size-12 text-cyan"/><p className="eyebrow mt-8">404 · EVIDENCE NOT FOUND</p><h1 className="display-title mt-4 text-5xl">This trail ends here.</h1><p className="body-copy mx-auto mt-5 max-w-md">The page may have moved, or the investigation link is no longer valid.</p><Link href="/" className="btn-primary mt-8"><ArrowLeft className="size-4"/>Return home</Link></div></div></PublicPageShell>;
}
