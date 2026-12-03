import Link from 'next/link';
import { ArrowRight, Check, Database, Fingerprint, KeyRound, LockKeyhole, Network, ShieldCheck } from 'lucide-react';
import { PublicPageShell } from '@/components/site/public-page-shell';
import { LandingHero } from '@/components/landing/hero';
import { CapabilityCard } from '@/components/landing/capability-card';
import { WorkflowStory } from '@/components/landing/workflow-story';
import { Reveal } from '@/components/motion/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { capabilities } from '@/lib/content';

const architectureFacts = [
  { value: '03', label: 'media investigation engines' },
  { value: '256', label: 'bit integrity fingerprints' },
  { value: '08', label: 'evidence channel categories' },
  { value: '04', label: 'transparent assessment outcomes' },
];

export default function HomePage() {
  return (
    <PublicPageShell>
      <LandingHero />

      <section className="border-y border-white/[.07] bg-white/[.012]">
        <div className="site-container grid grid-cols-2 gap-y-8 py-8 md:grid-cols-4 lg:py-10">
          {architectureFacts.map((fact, index) => (
            <Reveal key={fact.label} delay={index * .07} className="relative px-3 text-center md:px-8 md:text-left">
              <p className="font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">{fact.value}<span className="ml-1 text-sm text-cyan">/</span></p>
              <p className="mt-2 text-xs leading-5 text-muted md:text-sm">{fact.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative py-24 lg:py-36" aria-labelledby="capabilities-title">
        <div className="site-container">
          <Reveal><SectionHeading eyebrow="INVESTIGATION ENGINES" title="Five ways to follow the evidence." copy="Each capability answers a different forensic question. Together, they create an investigation you can inspect—not a score you have to trust." /></Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-6 lg:gap-6">
            {capabilities.map((capability, index) => <CapabilityCard key={capability.title} capability={capability} index={index} />)}
          </div>
        </div>
      </section>

      <WorkflowStory />

      <section className="relative overflow-hidden border-y border-white/[.07] bg-[#070c19] py-24 lg:py-32" aria-labelledby="architecture-title">
        <div className="hero-grid absolute inset-0 opacity-30" />
        <div className="site-container relative grid items-center gap-14 lg:grid-cols-[.9fr_1.1fr]">
          <Reveal>
            <SectionHeading eyebrow="EVIDENCE ARCHITECTURE" title="Raw findings stay separate from the explanation." copy="Detector outputs, provenance records, and generated reports have different jobs. TRUSTPIXEL keeps them distinct so an explanation can never quietly become evidence." />
            <div className="mt-8 space-y-3">
              {['Original detector output remains unchanged', 'Model and pipeline versions travel with results', 'Contradictions are shown, not averaged away', 'Missing provenance stays unknown—not fake'].map((item) => <div key={item} className="flex items-center gap-3 text-sm text-secondary"><span className="grid size-5 place-items-center rounded-full bg-cyan/10"><Check className="size-3 text-cyan" /></span>{item}</div>)}
            </div>
            <Link href="/technology" className="btn-secondary mt-8">Inspect the architecture <ArrowRight className="size-4" /></Link>
          </Reveal>
          <Reveal delay={.12}>
            <div className="gradient-border glass relative rounded-[28px] p-5 sm:p-8">
              <div className="absolute -right-20 -top-20 size-64 rounded-full bg-electric/10 blur-[90px]" />
              <div className="relative space-y-3">
                {[
                  { icon: Fingerprint, title: 'Evidence layer', text: 'Original media · SHA-256 · private object storage', color: 'text-cyan', bg: 'bg-cyan/10' },
                  { icon: Network, title: 'Analysis layer', text: 'Modality pipelines · detector results · provenance', color: 'text-electric', bg: 'bg-electric/10' },
                  { icon: Database, title: 'Fusion layer', text: 'Correlation · contradictions · calibrated assessment', color: 'text-lavender', bg: 'bg-violet/10' },
                  { icon: ShieldCheck, title: 'Explanation layer', text: 'Grounded summaries · recommendations · limitations', color: 'text-emerald-300', bg: 'bg-emerald-300/10' },
                ].map((layer, index) => (
                  <div key={layer.title} className="group flex items-center gap-4 rounded-2xl border border-white/[.08] bg-midnight/50 p-4 transition hover:border-white/15 hover:bg-midnight/75 sm:p-5">
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${layer.bg}`}><layer.icon className={`size-5 ${layer.color}`} /></span>
                    <div className="min-w-0 flex-1"><p className="font-display text-sm font-semibold text-ink sm:text-base">{layer.title}</p><p className="mt-1 truncate text-[11px] text-muted sm:text-xs">{layer.text}</p></div>
                    <span className="font-mono text-[10px] text-white/15">0{index + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-24 lg:py-32" aria-labelledby="security-title">
        <div className="site-container grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative mx-auto aspect-[1.15] max-w-[560px]">
              <div className="absolute inset-[8%] rounded-full border border-electric/15" />
              <div className="absolute inset-[20%] rounded-full border border-cyan/15" />
              <div className="absolute inset-[32%] rounded-full border border-violet/20" />
              <div className="glass absolute inset-[24%] grid place-items-center rounded-[32px]"><LockKeyhole className="size-16 text-cyan drop-shadow-[0_0_24px_rgba(57,223,255,.4)]" /></div>
              {[
                { icon: KeyRound, label: 'Private by design', className: 'left-0 top-[14%]' },
                { icon: Fingerprint, label: 'Integrity sealed', className: 'bottom-[12%] right-0' },
              ].map((chip) => <div key={chip.label} className={`glass absolute ${chip.className} flex items-center gap-2 rounded-xl px-4 py-3 text-xs text-secondary`}><chip.icon className="size-4 text-cyan" />{chip.label}</div>)}
            </div>
          </Reveal>
          <Reveal delay={.1} className="order-1 lg:order-2">
            <SectionHeading eyebrow="EVIDENCE PROTECTION" title="Sensitive media deserves more than a upload button." copy="TRUSTPIXEL is designed around private storage, strict file validation, authorized previews, and an auditable chain from upload to report." />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[['Magic-byte validation', 'File content is checked—not just its extension.'], ['Private evidence storage', 'Originals and generated artifacts stay access-controlled.'], ['Signed previews', 'Media access expires instead of becoming a public URL.'], ['Audit history', 'Investigation actions retain timestamps and actor context.']].map(([title, text]) => <div key={title} className="rounded-xl border border-white/[.08] bg-white/[.02] p-4"><h3 className="text-sm font-semibold text-ink">{title}</h3><p className="mt-2 text-xs leading-5 text-muted">{text}</p></div>)}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-24 pt-4 lg:pb-32">
        <div className="site-container">
          <Reveal>
            <div className="gradient-border relative overflow-hidden rounded-[30px] px-6 py-16 text-center sm:px-12 lg:py-20">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(49,139,255,.17),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(136,87,255,.14),transparent_55%)]" />
              <div className="hero-grid absolute inset-0 opacity-40" />
              <div className="relative mx-auto max-w-3xl"><p className="eyebrow">BEGIN WITH THE ORIGINAL</p><h2 className="display-title mt-5 text-4xl sm:text-5xl">Have media worth questioning?</h2><p className="body-copy mx-auto mt-5 max-w-xl">Create a case, preserve the evidence, and see what independent forensic channels can actually establish.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/investigations/new" className="btn-primary !min-h-13 !px-7">Start Investigation <ArrowRight className="size-4" /></Link><Link href="/dashboard" className="btn-secondary !min-h-13 !px-7">Open Dashboard</Link></div></div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicPageShell>
  );
}
