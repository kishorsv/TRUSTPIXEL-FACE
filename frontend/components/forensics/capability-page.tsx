import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, ArrowRight, CheckCircle2, FileSearch, ShieldQuestion } from 'lucide-react';
import Link from 'next/link';
import { PublicPageShell } from '@/components/site/public-page-shell';
import { SubpageHero } from '@/components/site/subpage-hero';
import { CapabilityVisual } from '@/components/landing/capability-visual';
import { SectionHeading } from '@/components/ui/section-heading';
import { Reveal } from '@/components/motion/reveal';
import { IntegrationStatus } from '@/components/site/integration-status';
import type { Capability } from '@/lib/content';

export type ForensicPageData = {
  eyebrow: string;
  title: string;
  copy: string;
  icon: LucideIcon;
  visual: Capability['visual'];
  question: string;
  channels: Array<{ title: string; text: string }>;
  caution: string;
  ready: string[];
  configured: string[];
  planned: string[];
};

export function ForensicCapabilityPage({ data }: { data: ForensicPageData }) {
  return (
    <PublicPageShell>
      <SubpageHero eyebrow={data.eyebrow} title={data.title} copy={data.copy} icon={data.icon}>
        <div className="gradient-border glass relative aspect-[1.65] overflow-hidden rounded-[26px] p-3"><div className="dot-matrix absolute inset-0 opacity-30"/><div className="relative size-full"><CapabilityVisual type={data.visual}/></div></div>
      </SubpageHero>
      <section className="py-16"><div className="site-container"><Reveal><SectionHeading eyebrow="INVESTIGATION CHANNELS" title={data.question} /></Reveal><div className="mt-10 grid gap-5 md:grid-cols-2">{data.channels.map((channel,index)=><Reveal key={channel.title} delay={index*.06} className="app-panel"><div className="flex items-start gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cyan/10"><FileSearch className="size-4 text-cyan"/></span><div><h2 className="font-display text-lg font-semibold text-ink">{channel.title}</h2><p className="mt-3 text-sm leading-7 text-secondary">{channel.text}</p></div></div></Reveal>)}</div></div></section>
      <section className="border-y border-white/[.07] bg-white/[.012] py-16"><div className="site-container"><Reveal><div className="glass flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-start sm:p-8"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-300/10"><AlertTriangle className="size-5 text-amber-300"/></span><div><p className="eyebrow !text-amber-300/80">FORENSIC LIMITATION</p><h2 className="display-title mt-3 text-2xl">What this evidence cannot tell you</h2><p className="mt-4 max-w-4xl text-sm leading-7 text-secondary">{data.caution}</p></div></div></Reveal></div></section>
      <section className="py-20"><div className="site-container"><Reveal><SectionHeading eyebrow="CURRENT IMPLEMENTATION" title="Real status, not a simulated detector demo." copy="This page describes the repository’s actual integration state. Uploading media does not fabricate a completed analysis when workers, models, or external services are unavailable." /></Reveal><div className="mt-10"><IntegrationStatus ready={data.ready} configured={data.configured} planned={data.planned}/></div><Reveal delay={.1} className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-cyan/15 bg-cyan/[.035] p-6 sm:flex-row sm:items-center"><div className="flex items-start gap-3"><ShieldQuestion className="mt-1 size-5 shrink-0 text-cyan"/><p className="max-w-2xl text-sm leading-6 text-secondary">Start with evidence preservation. Analysis results appear only when the backend returns them.</p></div><Link href="/investigations/new" className="btn-primary shrink-0">Open workspace <ArrowRight className="size-4"/></Link></Reveal></div></section>
    </PublicPageShell>
  );
}
