'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { ForensicConsole } from './forensic-console';

const NetworkField = dynamic(() => import('./network-field').then((module) => module.NetworkField), { ssr: false });

export function LandingHero() {
  const reduced = useReducedMotion();
  const enter = (delay: number) => reduced ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: .75, delay, ease: [.22, 1, .36, 1] as const } };

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32 lg:pb-24 lg:pt-36" aria-labelledby="hero-title">
      <div className="absolute inset-0"><NetworkField /></div>
      <div className="hero-grid absolute inset-0" />
      <div className="absolute -left-32 top-10 size-[500px] animate-drift rounded-full bg-electric/[.09] blur-[130px]" />
      <div className="absolute -right-20 bottom-0 size-[550px] rounded-full bg-violet/[.08] blur-[150px]" />
      <div className="hero-vignette absolute inset-0" />
      <div className="noise pointer-events-none absolute inset-0" />
      <div className="site-container relative z-10 grid items-center gap-16 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 xl:gap-16">
        <div className="max-w-[700px]">
          <motion.div {...enter(.05)} className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan/15 bg-cyan/[.045] px-3.5 py-2"><ShieldCheck className="size-3.5 text-cyan" /><span className="font-mono text-[10px] uppercase tracking-[.18em] text-cyan/90">AI-powered multimodal digital forensics</span></motion.div>
          <motion.p {...enter(.12)} className="mb-4 font-display text-sm font-semibold tracking-[.22em] text-secondary">TRUSTPIXEL</motion.p>
          <motion.h1 {...enter(.18)} id="hero-title" className="display-title text-[clamp(3.2rem,7.2vw,6.8rem)] leading-[.94]">Don’t just see it.<br /><span className="text-shine">Verify it.</span></motion.h1>
          <motion.p {...enter(.28)} className="body-copy mt-7 max-w-xl">Investigate images, videos, and audio with evidence-driven AI. Examine independent signals, preserve the original, and understand what the evidence cannot tell you.</motion.p>
          <motion.div {...enter(.38)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/investigations/new" className="btn-primary !min-h-13 !px-7">Start Investigation <ArrowRight className="size-4" /></Link>
            <Link href="/technology" className="btn-secondary !min-h-13 !px-7"><Play className="size-4" /> Explore Technology</Link>
          </motion.div>
          <motion.div {...enter(.48)} className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted">
            <span className="flex items-center gap-2"><span className="size-1 rounded-full bg-cyan" />SHA-256 evidence fingerprints</span>
            <span className="flex items-center gap-2"><span className="size-1 rounded-full bg-electric" />C2PA provenance checks</span>
            <span className="flex items-center gap-2"><span className="size-1 rounded-full bg-violet" />Uncertainty preserved</span>
          </motion.div>
        </div>
        <ForensicConsole />
      </div>
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-muted md:flex"><span className="font-mono text-[9px] uppercase tracking-[.22em]">Follow the evidence</span><span className="h-8 w-px bg-gradient-to-b from-cyan/50 to-transparent" /></div>
    </section>
  );
}
