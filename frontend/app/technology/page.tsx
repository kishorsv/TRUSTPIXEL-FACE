import type { Metadata } from 'next';
import { Braces, Cpu, Database, FileLock2, Network, Workflow } from 'lucide-react';
import { PublicPageShell } from '@/components/site/public-page-shell';
import { SubpageHero } from '@/components/site/subpage-hero';
import { SectionHeading } from '@/components/ui/section-heading';
import { Reveal } from '@/components/motion/reveal';
import { IntegrationStatus } from '@/components/site/integration-status';

export const metadata: Metadata = { title: 'Technology', description: 'TRUSTPIXEL architecture, forensic methods, and implementation status.' };

const layers = [
  { icon: Braces, title: 'Next.js web application', text: 'App Router, TypeScript, Tailwind CSS, Framer Motion, accessible responsive navigation, and real API states.' },
  { icon: Network, title: 'FastAPI investigation API', text: 'Pydantic contracts, JWT authentication, media validation, investigation ownership, and signed media previews.' },
  { icon: Database, title: 'PostgreSQL evidence records', text: 'SQLAlchemy models for cases, media, jobs, detector results, evidence, provenance, reports, and audit logs.' },
  { icon: Workflow, title: 'Asynchronous workers', text: 'Celery and Redis contracts isolate longer-running analysis from normal web requests.' },
  { icon: Cpu, title: 'Specialized forensic models', text: 'OpenCV, librosa, FFmpeg, image/audio detector candidates, and Gemini only for evidence-grounded explanation.' },
  { icon: FileLock2, title: 'Evidence integrity', text: 'Magic-byte checks, size limits, SHA-256 fingerprints, private storage, and versioned detector results.' },
];

export default function TechnologyPage() {
  return <PublicPageShell><SubpageHero eyebrow="SYSTEM ARCHITECTURE" title="Independent forensic channels. One traceable investigation." copy="The platform separates acquisition, analysis, evidence, and explanation so every conclusion remains inspectable." icon={Cpu} /><section className="pb-16"><div className="site-container grid gap-5 md:grid-cols-2 lg:grid-cols-3">{layers.map((layer,index)=><Reveal key={layer.title} delay={index*.05} className="app-panel"><span className="grid size-10 place-items-center rounded-xl bg-electric/10"><layer.icon className="size-5 text-cyan"/></span><h2 className="display-title mt-5 text-xl">{layer.title}</h2><p className="mt-3 text-sm leading-6 text-secondary">{layer.text}</p></Reveal>)}</div></section><section className="border-y border-white/[.07] bg-white/[.012] py-20"><div className="site-container"><Reveal><SectionHeading eyebrow="IMPLEMENTATION LEDGER" title="No simulated models. No invented benchmark scores." copy="The current application distinguishes code that exists from integrations that need credentials, services, model evaluation, or further engineering." /></Reveal><div className="mt-10"><IntegrationStatus ready={['Complete Next.js App Router frontend','Typed FastAPI client with real loading and error states','Authentication, investigation, upload, analysis, fusion, and report contracts','Client-side file type/size pre-validation and server-side validation workflow','HTML and JSON report exports','Reduced-motion aware animation system']} configured={['PostgreSQL database and migrations','Supabase Storage and RLS policies','Redis and Celery worker deployment','Detector model revisions, licensing, and independent evaluation','Gemini API key and response-schema evaluation','c2patool executable and trust-anchor configuration']} planned={['Production PDF output (HTML currently backs the PDF code path)','Trained temporal consistency model','Speaker consistency and diarization','Full browser end-to-end environment with live backend services']} /></div></section><section className="py-20"><div className="site-container"><Reveal><SectionHeading eyebrow="FORENSIC CAUTION" title="A model score is a signal—not a probability of truth." copy="Model cards and benchmark claims must be reproduced on independent, licensed evaluation datasets before deployment. Compression, resizing, unseen generators, and dataset leakage all matter. No accuracy percentage is displayed in this interface without a measured project baseline." /></Reveal></div></section></PublicPageShell>;
}
