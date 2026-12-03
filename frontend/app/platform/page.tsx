import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Files, Layers3, Network, ShieldQuestion } from 'lucide-react';
import { PublicPageShell } from '@/components/site/public-page-shell';
import { SubpageHero } from '@/components/site/subpage-hero';
import { SectionHeading } from '@/components/ui/section-heading';
import { Reveal } from '@/components/motion/reveal';
import { IntegrationStatus } from '@/components/site/integration-status';

export const metadata: Metadata = { title: 'Platform', description: 'Explore TRUSTPIXEL evidence fusion, reporting, and investigation architecture.' };

export default function PlatformPage() {
  return (
    <PublicPageShell>
      <SubpageHero eyebrow="ONE INVESTIGATION, MANY SIGNALS" title="A platform built around evidence—not a single detector." copy="TRUSTPIXEL connects secure ingestion, media-specific analysis, provenance checks, evidence fusion, and traceable reporting in one investigation workflow." icon={Layers3}>
        <div className="glass rounded-3xl p-6"><div className="grid grid-cols-3 gap-3">{['IMAGE', 'VIDEO', 'AUDIO'].map((type) => <div key={type} className="rounded-xl border border-white/10 bg-white/[.025] py-5 text-center font-mono text-[10px] tracking-widest text-secondary">{type}</div>)}</div><div className="my-4 flex justify-center"><Network className="size-6 text-cyan" /></div><div className="rounded-xl border border-cyan/20 bg-cyan/[.045] py-5 text-center"><p className="font-display font-semibold text-ink">Evidence Fusion</p><p className="mt-1 text-xs text-muted">Correlation · Contradictions · Limitations</p></div></div>
      </SubpageHero>

      <section id="fusion" className="scroll-mt-28 py-20"><div className="site-container"><Reveal><SectionHeading eyebrow="EVIDENCE FUSION" title="Correlate findings. Keep the contradictions." copy="Fusion is not an average of confidence scores. It evaluates whether signals apply to the media, records independent detector versions, and surfaces conflicting outcomes." /></Reveal><div className="mt-12 grid gap-5 md:grid-cols-3">{[{ title: 'Applicable evidence', text: 'Each channel is evaluated in the context of the submitted media type and processing status.', icon: Network },{ title: 'Contradictory evidence', text: 'Conflicting synthetic and authentic signals are retained for review instead of being hidden.', icon: ShieldQuestion },{ title: 'Transparent outcome', text: 'Verified provenance, manipulation indicators, inconclusive, and no credential found remain distinct.', icon: Files }].map((item,index)=><Reveal key={item.title} delay={index*.08} className="app-panel"><item.icon className="size-6 text-cyan"/><h3 className="display-title mt-5 text-xl">{item.title}</h3><p className="mt-3 text-sm leading-6 text-secondary">{item.text}</p></Reveal>)}</div></div></section>

      <section id="reports" className="scroll-mt-28 border-y border-white/[.07] bg-white/[.012] py-20"><div className="site-container grid gap-10 lg:grid-cols-2"><Reveal><SectionHeading eyebrow="TRACEABLE REPORTS" title="From observation to source, without the gaps." copy="Reports carry the original fingerprint, media metadata, detector output, model versions, evidence items, limitations, and recommendations. HTML and JSON exports are available in the current backend; genuine PDF rendering remains an integration task." /><Link href="/investigations" className="btn-secondary mt-8">Open investigation history <ArrowRight className="size-4"/></Link></Reveal><Reveal delay={.1}><div className="glass rounded-3xl p-6"><div className="space-y-3">{['Investigation metadata','Media fingerprints','Detector results','Provenance verification','Evidence & contradictions','Limitations & recommendations'].map((item,index)=><div key={item} className="flex items-center gap-4 rounded-xl border border-white/[.08] bg-midnight/40 p-4"><span className="font-mono text-xs text-cyan">0{index+1}</span><span className="text-sm text-secondary">{item}</span></div>)}</div></div></Reveal></div></section>

      <section className="py-20"><div className="site-container"><Reveal><SectionHeading eyebrow="IMPLEMENTATION STATUS" title="What works today—and what still needs configuration." /></Reveal><div className="mt-10"><IntegrationStatus ready={['Next.js responsive frontend and route navigation','JWT authentication client and token refresh','Investigation creation, listing, detail, and deletion API','Validated media upload with real progress and SHA-256 response','Backend analysis job state and polling contracts','HTML and JSON investigation report generation']} configured={['Supabase project, private buckets, and PostgreSQL','Redis and Celery workers for asynchronous jobs','Specialized AI detector weights and model revisions','c2patool for provenance verification','Gemini API for evidence-grounded explanations']} planned={['Production-grade PDF renderer','Validated temporal video model','Real-time WebSocket push updates']} /></div></section>
    </PublicPageShell>
  );
}
