import Link from 'next/link';
import { AlertCircle, ArrowRight, Inbox, Loader2, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageLoader({ label = 'Loading investigation data…' }: { label?: string }) {
  return <div className="flex min-h-[240px] items-center justify-center gap-3 text-sm text-secondary" role="status"><Loader2 className="size-5 animate-spin text-cyan" />{label}</div>;
}

export function EmptyState({ title, description, action, className }: { title: string; description: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[.015] px-6 py-12 text-center', className)}>
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-electric/10 text-electric"><Inbox className="size-6" /></span>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-secondary">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, retry }: { error: string; retry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-400/20 bg-red-400/[.055] p-5" role="alert">
      <div className="flex items-start gap-3"><AlertCircle className="mt-0.5 size-5 shrink-0 text-red-300" /><div><h3 className="font-semibold text-red-100">Investigation service unavailable</h3><p className="mt-1 text-sm leading-6 text-red-100/70">{error}</p>{retry && <button onClick={retry} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-red-200/20 px-4 text-sm font-medium text-red-100 transition hover:bg-red-200/10">Try again <ArrowRight className="size-4" /></button>}</div></div>
    </div>
  );
}

export function AccessRequired({ feature = 'this workspace' }: { feature?: string }) {
  return (
    <div className="site-container py-24">
      <div className="glass mx-auto max-w-xl rounded-3xl p-8 text-center sm:p-12">
        <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-electric/10 text-electric"><LogIn className="size-7" /></span>
        <h1 className="display-title text-3xl">Sign in to open {feature}</h1>
        <p className="mt-4 text-secondary">Your cases, evidence, and reports are private to your account.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/login" className="btn-primary">Sign in <ArrowRight className="size-4" /></Link><Link href="/register" className="btn-secondary">Create account</Link></div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
    processing: 'border-cyan/20 bg-cyan/10 text-cyan',
    queued: 'border-white/10 bg-white/5 text-secondary',
    created: 'border-violet/20 bg-violet/10 text-lavender',
    failed: 'border-red-300/20 bg-red-300/10 text-red-200',
    cancelled: 'border-white/10 bg-white/5 text-muted',
    generating: 'border-cyan/20 bg-cyan/10 text-cyan',
  };
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize', styles[status] || styles.queued)}>{status === 'processing' && <span className="size-1.5 animate-pulse rounded-full bg-cyan" />}{status.replaceAll('_', ' ')}</span>;
}
