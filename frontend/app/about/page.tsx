import type { Metadata } from 'next';
import { Scale, ShieldCheck } from 'lucide-react';
import { PublicPageShell } from '@/components/site/public-page-shell';
import { SubpageHero } from '@/components/site/subpage-hero';
import { SectionHeading } from '@/components/ui/section-heading';
import { Reveal } from '@/components/motion/reveal';

export const metadata: Metadata = { title: 'About', description: 'The forensic principles behind TRUSTPIXEL.' };

const principles = [
  ['Evidence over assertion', 'No media is called authentic merely because a detector found no manipulation. Absence of a signal is not evidence of authenticity.'],
  ['Provenance is not truth', 'A valid C2PA credential can verify defined cryptographic assertions. It cannot prove that every statement in the content is true.'],
  ['Transcription is not authentication', 'Speech-to-text can describe what was said. It does not establish who said it or whether the voice is genuine.'],
  ['Uncertainty stays visible', 'Weak, missing, and contradictory evidence can produce an inconclusive assessment. The platform does not force a binary verdict.'],
  ['Explanations do not create evidence', 'AI-generated summaries must use supplied findings and detector versions. They cannot invent scores or replace raw results.'],
  ['Originals remain originals', 'Uploaded evidence is fingerprinted and preserved. Derived frames, spectrograms, and reports are separate artifacts.'],
];

export default function AboutPage() {
  return <PublicPageShell><SubpageHero eyebrow="FORENSIC PRODUCT PRINCIPLES" title="Built for investigators who need to defend the finding." copy="TRUSTPIXEL is for journalists, fact-checkers, researchers, cybersecurity teams, and media investigators who need more than a fake-or-real percentage." icon={Scale} /><section className="pb-24"><div className="site-container"><Reveal><SectionHeading eyebrow="WHY TRUSTPIXEL" title="A credible investigation includes what the system cannot prove." /></Reveal><div className="mt-12 grid gap-5 md:grid-cols-2">{principles.map(([title,text],index)=><Reveal key={title} delay={index*.05} className="app-panel"><ShieldCheck className="size-5 text-cyan"/><h2 className="display-title mt-4 text-xl">{title}</h2><p className="mt-3 text-sm leading-7 text-secondary">{text}</p></Reveal>)}</div></div></section></PublicPageShell>;
}
