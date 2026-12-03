'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import type { Capability } from '@/lib/content';
import { cn } from '@/lib/utils';
import { CapabilityVisual } from './capability-visual';

export function CapabilityCard({ capability, index }: { capability: Capability; index: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const Icon = capability.icon;

  function tilt(event: MouseEvent<HTMLAnchorElement>) {
    if (reduced || !ref.current || window.innerWidth < 1024) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    ref.current.style.transform = `perspective(1000px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-3px)`;
  }
  function reset() { if (ref.current) ref.current.style.transform = ''; }

  return (
    <motion.div initial={reduced ? false : { opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: .6, delay: index * .08 }} className={cn(index < 3 ? 'lg:col-span-2' : 'lg:col-span-3')}>
      <Link ref={ref} href={capability.href} onMouseMove={tilt} onMouseLeave={reset} className="capability-card gradient-border glass group flex h-full min-h-[390px] flex-col overflow-hidden rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">
        <div className={cn('relative h-[160px] overflow-hidden border-b border-white/[.07] px-5 pt-3', capability.tone === 'violet' ? 'bg-violet/[.035]' : capability.tone === 'cyan' ? 'bg-cyan/[.025]' : 'bg-electric/[.03]')}>
          <div className="dot-matrix absolute inset-0 opacity-30" />
          <div className="relative size-full transition duration-500 group-hover:scale-[1.025]"><CapabilityVisual type={capability.visual} /></div>
          <span className={cn('absolute left-5 top-5 grid size-10 place-items-center rounded-xl border backdrop-blur-md', capability.tone === 'violet' ? 'border-violet/25 bg-violet/10 text-lavender' : capability.tone === 'cyan' ? 'border-cyan/25 bg-cyan/10 text-cyan' : 'border-electric/25 bg-electric/10 text-electric')}><Icon className="size-5" /></span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="eyebrow !text-[9px]">{capability.eyebrow}</p>
          <h3 className="display-title mt-3 text-2xl">{capability.title}</h3>
          <p className="mt-3 flex-1 text-sm leading-6 text-secondary">{capability.description}</p>
          <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/[.07] pt-5"><p className="font-mono text-[9px] leading-4 text-muted">{capability.detail}</p><span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 text-secondary transition group-hover:border-cyan/30 group-hover:bg-cyan/10 group-hover:text-cyan"><ArrowUpRight className="size-4" /></span></div>
        </div>
      </Link>
    </motion.div>
  );
}
