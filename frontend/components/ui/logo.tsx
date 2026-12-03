import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn('group inline-flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan', className)} aria-label="TRUSTPIXEL home">
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl border border-cyan/25 bg-gradient-to-br from-electric/25 to-violet/20 shadow-glow-cyan">
        <svg viewBox="0 0 36 36" className="size-7" fill="none" aria-hidden="true">
          <path d="M18 5 29 28H7L18 5Z" stroke="url(#logo-a)" strokeWidth="2" />
          <path d="m18 12 6.5 13.5h-13L18 12Z" fill="url(#logo-b)" fillOpacity=".22" />
          <circle cx="18" cy="23" r="2.5" fill="#39DFFF" />
          <defs>
            <linearGradient id="logo-a" x1="7" y1="5" x2="29" y2="28"><stop stopColor="#39DFFF"/><stop offset="1" stopColor="#8857FF"/></linearGradient>
            <linearGradient id="logo-b" x1="12" y1="12" x2="24" y2="26"><stop stopColor="#318BFF"/><stop offset="1" stopColor="#8857FF"/></linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && <span className="font-display text-[15px] font-semibold tracking-[.14em] text-ink">TRUST<span className="text-cyan">PIXEL</span></span>}
    </Link>
  );
}
