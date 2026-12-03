'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { workflow } from '@/lib/content';
import { SectionHeading } from '@/components/ui/section-heading';

export function WorkflowStory() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pathLength = useTransform(scrollYProgress, [0.15, 0.75], [0, 1]);
  const orbY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-60, 60]);

  return (
    <section ref={ref} className="relative overflow-hidden py-24 lg:py-36" aria-labelledby="workflow-title">
      <motion.div style={{ y: orbY }} className="absolute right-[-10%] top-1/3 size-[500px] rounded-full bg-violet/[.055] blur-[140px]" />
      <div className="site-container relative">
        <SectionHeading eyebrow="INVESTIGATION WORKFLOW" title="A chain of evidence, not a black-box verdict." copy="Every stage adds context. Every result keeps its source, model version, and limitations attached." />
        <div className="relative mt-16 grid gap-6 lg:grid-cols-3 lg:gap-8">
          <svg className="absolute left-[16%] right-[16%] top-12 hidden h-2 w-[68%] lg:block" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1h100" stroke="rgba(168,179,204,.12)" strokeWidth="1"/><motion.path d="M0 1h100" stroke="url(#workflow-line)" strokeWidth="1.5" style={{ pathLength }} /><defs><linearGradient id="workflow-line"><stop stopColor="#39DFFF"/><stop offset="1" stopColor="#8857FF"/></linearGradient></defs></svg>
          {workflow.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.article key={step.number} initial={reduced ? false : { opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .16, duration: .65 }} className="relative rounded-3xl border border-white/[.09] bg-surface/45 p-7 lg:p-8">
                <div className="relative z-10 mb-8 flex items-center justify-between"><span className="gradient-border glass grid size-14 place-items-center rounded-2xl"><Icon className="size-6 text-cyan" /></span><span className="font-display text-5xl font-semibold text-white/[.055]">{step.number}</span></div>
                <h3 className="display-title text-2xl">{step.title}</h3><p className="mt-4 text-sm leading-7 text-secondary">{step.text}</p>
              </motion.article>
            );
          })}
        </div>
        <div className="glass mt-8 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><p className="max-w-3xl text-sm leading-6 text-secondary"><strong className="font-medium text-ink">A detector did not find manipulation?</strong> That is not proof of authenticity. TRUSTPIXEL records the limitation and may return <span className="text-cyan">inconclusive</span>.</p><span className="data-chip shrink-0 !border-cyan/20 !bg-cyan/[.05] !text-cyan">No false certainty</span></div>
      </div>
    </section>
  );
}
