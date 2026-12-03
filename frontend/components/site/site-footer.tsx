import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/ui/logo';

const groups = [
  { title: 'Investigate', links: [{ label: 'New investigation', href: '/investigations/new' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Investigation history', href: '/investigations' }] },
  { title: 'Forensics', links: [{ label: 'Image analysis', href: '/forensics/image' }, { label: 'Video intelligence', href: '/forensics/video' }, { label: 'Audio forensics', href: '/forensics/audio' }] },
  { title: 'Platform', links: [{ label: 'Technology', href: '/technology' }, { label: 'Evidence fusion', href: '/platform#fusion' }, { label: 'Reports', href: '/platform#reports' }, { label: 'About', href: '/about' }] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[.08] bg-[#040711]">
      <div className="site-container grid gap-12 py-14 md:grid-cols-[1.4fr_2fr] lg:py-20">
        <div><Logo /><p className="mt-5 max-w-sm text-sm leading-6 text-secondary">Multimodal digital forensics that preserves the evidence, explains the signals, and leaves room for doubt.</p><p className="mt-6 font-mono text-xs uppercase tracking-[.2em] text-cyan/70">Don’t just see it. Verify it.</p></div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{groups.map((group) => <div key={group.title}><h2 className="text-sm font-semibold text-ink">{group.title}</h2><ul className="mt-4 space-y-3">{group.links.map((link) => <li key={link.href}><Link href={link.href} className="group inline-flex min-h-8 items-center gap-1 text-sm text-muted transition hover:text-cyan">{link.label}<ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" /></Link></li>)}</ul></div>)}</div>
      </div>
      <div className="border-t border-white/[.07]"><div className="site-container flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} TRUSTPIXEL. Hackathon research prototype.</p><p>Original SVG illustrations. No external stock imagery.</p></div></div>
    </footer>
  );
}
