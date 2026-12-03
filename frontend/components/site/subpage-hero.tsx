import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function SubpageHero({ eyebrow, title, copy, icon: Icon, children }: { eyebrow: string; title: string; copy: string; icon: LucideIcon; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="hero-grid absolute inset-0 opacity-50" /><div className="absolute left-[15%] top-0 size-[400px] rounded-full bg-electric/[.08] blur-[130px]" /><div className="absolute right-[5%] top-[20%] size-[360px] rounded-full bg-violet/[.06] blur-[120px]" />
      <div className="site-container relative grid items-end gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <div className="max-w-3xl"><div className="mb-6 grid size-12 place-items-center rounded-2xl border border-cyan/20 bg-cyan/[.06] text-cyan"><Icon className="size-6" /></div><p className="eyebrow">{eyebrow}</p><h1 className="display-title mt-5 text-4xl leading-[1.03] sm:text-5xl lg:text-6xl">{title}</h1><p className="body-copy mt-6 max-w-2xl">{copy}</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/investigations/new" className="btn-primary">Start Investigation <ArrowRight className="size-4" /></Link><Link href="/technology" className="btn-secondary">Explore Technology</Link></div></div>
        {children && <div>{children}</div>}
      </div>
    </section>
  );
}
