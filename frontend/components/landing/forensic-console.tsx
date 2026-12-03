'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Braces, Check, FileLock2, ScanSearch, ShieldQuestion } from 'lucide-react';

const steps = [
  { icon: FileLock2, label: 'Evidence intake', detail: 'Validate · fingerprint · preserve', state: 'Ready', color: 'text-cyan' },
  { icon: ScanSearch, label: 'Independent analysis', detail: 'Run applicable forensic channels', state: 'Awaiting media', color: 'text-electric' },
  { icon: ShieldQuestion, label: 'Provenance review', detail: 'Verify credentials when present', state: 'Not asserted', color: 'text-lavender' },
  { icon: Braces, label: 'Traceable findings', detail: 'Observations · limits · evidence IDs', state: 'Structured output', color: 'text-emerald-300' },
];

export function ForensicConsole() {
  const reduced = useReducedMotion();
  return (
    <motion.div initial={reduced ? false : { opacity: 0, scale: .96, rotateY: -4 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }} transition={{ duration: 1, delay: .35, ease: [.22, 1, .36, 1] }} className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
      <div className="absolute -inset-8 rounded-[50%] bg-electric/10 blur-[80px]" aria-hidden="true" />
      <div className="gradient-border glass relative overflow-hidden rounded-[26px] shadow-glow">
        <div className="flex items-center justify-between border-b border-white/[.08] px-5 py-4">
          <div className="flex items-center gap-2.5"><span className="size-2 rounded-full bg-cyan shadow-[0_0_12px_#39DFFF]" /><span className="font-mono text-[10px] uppercase tracking-[.18em] text-secondary">Investigation workspace</span></div>
          <span className="data-chip">Pipeline v1.0</span>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-[.9fr_1.1fr] sm:p-6">
          <div className="relative min-h-[270px] overflow-hidden rounded-2xl border border-white/10 bg-[#070d1c]">
            <div className="hero-grid absolute inset-0 opacity-60" />
            <svg viewBox="0 0 240 290" className="absolute inset-0 size-full" fill="none" aria-hidden="true">
              <defs><linearGradient id="console-a" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#39DFFF"/><stop offset="1" stopColor="#8857FF"/></linearGradient><radialGradient id="console-b"><stop stopColor="#318BFF" stopOpacity=".22"/><stop offset="1" stopColor="#318BFF" stopOpacity="0"/></radialGradient></defs>
              <ellipse cx="120" cy="145" rx="90" ry="100" fill="url(#console-b)" />
              {[0,1,2].map((item) => <rect key={item} x={45+item*8} y={55+item*8} width={150-item*16} height={180-item*16} rx="8" stroke="url(#console-a)" strokeOpacity={.18+item*.18} />)}
              <path d="M63 201 94 165l24 25 28-42 32 53" stroke="url(#console-a)" strokeWidth="1.5" strokeOpacity=".65" />
              <path d="M64 85h52M64 98h32M64 111h42" stroke="#A8B3CC" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" />
              <circle cx="173" cy="86" r="16" stroke="#39DFFF" strokeOpacity=".45" strokeDasharray="3 4" className="origin-[173px_86px] animate-[spin_12s_linear_infinite]" />
              <path d="m166 86 5 5 10-12" stroke="#39DFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M32 145h176M120 35v220" stroke="#39DFFF" strokeOpacity=".09" strokeDasharray="2 5" />
            </svg>
            <div className="scan-line absolute inset-x-0 top-0 h-16 animate-scan" />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-white/10 bg-midnight/80 px-3 py-2 backdrop-blur-md"><span className="font-mono text-[9px] uppercase tracking-widest text-muted">Source media</span><span className="font-mono text-[9px] text-cyan">Not submitted</span></div>
          </div>
          <div className="flex flex-col justify-center gap-2.5">
            {steps.map((step, index) => (
              <motion.div key={step.label} initial={reduced ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .55 + index * .12 }} className="group flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-3 transition hover:border-white/15 hover:bg-white/[.045]">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/[.045]"><step.icon className={`size-4 ${step.color}`} /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-ink">{step.label}</p><p className="mt-0.5 truncate text-[10px] text-muted">{step.detail}</p></div>
                {index === 0 ? <Check className="size-3.5 text-emerald-300" /> : <span className="size-1.5 rounded-full bg-muted/50" />}
              </motion.div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-white/[.08] bg-black/10 px-5 py-3"><span className="text-[10px] text-muted">No authenticity verdict without evidence</span><span className="font-mono text-[9px] uppercase tracking-wider text-cyan/80">Evidence first</span></div>
      </div>
      <motion.div animate={reduced ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} className="glass absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex lg:-left-10"><span className="grid size-9 place-items-center rounded-xl bg-emerald-300/10"><FileLock2 className="size-4 text-emerald-300" /></span><div><p className="text-xs font-medium text-ink">Original preserved</p><p className="mt-0.5 font-mono text-[9px] text-muted">SHA-256 integrity chain</p></div></motion.div>
    </motion.div>
  );
}
