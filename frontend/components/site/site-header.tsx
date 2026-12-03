'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { publicNavigation } from '@/lib/content';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/ui/logo';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-500', scrolled ? 'py-3' : 'py-5')}>
      <div className="site-container">
        <div className={cn('flex h-16 items-center justify-between rounded-2xl px-3 transition-all duration-500 sm:px-4', scrolled || open ? 'glass shadow-[0_12px_40px_rgba(0,0,0,.25)]' : 'border border-transparent')}>
          <Logo />
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary navigation">
            {publicNavigation.map((item) => (
              <Link key={item.href} href={item.href} className={cn('relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan', isActive(item.href) ? 'text-ink' : 'text-secondary hover:text-ink')}>
                {item.label}
                {isActive(item.href) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-electric via-cyan to-violet" />}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/dashboard" className="btn-ghost !min-h-10 !px-4">Dashboard</Link>
            <Link href="/investigations/new" className="btn-primary !min-h-10 !px-4">Start Investigation <ArrowUpRight className="size-4" /></Link>
          </div>
          <button className="icon-button sm:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-navigation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 top-[76px] z-40 bg-midnight/95 px-5 pb-8 pt-6 backdrop-blur-xl sm:hidden">
            <nav className="flex h-full flex-col" aria-label="Mobile navigation">
              <div className="flex-1 space-y-1">
                {publicNavigation.map((item, index) => (
                  <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * .035 }}>
                    <Link href={item.href} className={cn('flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-medium', isActive(item.href) ? 'bg-electric/10 text-cyan' : 'text-secondary')}>
                      {item.label}<ArrowUpRight className="size-4" />
                    </Link>
                  </motion.div>
                ))}
              </div>
              <div className="grid gap-3 border-t border-white/10 pt-6"><Link href="/dashboard" className="btn-secondary">Open Dashboard</Link><Link href="/investigations/new" className="btn-primary">Start Investigation <ArrowUpRight className="size-4" /></Link></div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
