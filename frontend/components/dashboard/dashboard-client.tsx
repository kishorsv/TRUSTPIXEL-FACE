'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Activity, AlertTriangle, ArrowRight, CheckCircle2, Clock3, FileSearch, Files, Plus, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/app/app-shell';
import { useAuth } from '@/components/auth/auth-provider';
import { AccessRequired, EmptyState, ErrorState, PageLoader, StatusBadge } from '@/components/ui/states';
import { API_BASE_URL, healthApi, investigationsApi } from '@/lib/api/client';
import type { InvestigationList } from '@/lib/api/types';
import { cn, relativeTime } from '@/lib/utils';

const StatusChart = dynamic(() => import('./status-chart').then((module) => module.StatusChart), { ssr: false, loading: () => <div className="h-[240px] animate-pulse rounded-xl bg-white/[.025]" /> });

export function DashboardClient() {
  const { status } = useAuth();
  const [data, setData] = useState<InvestigationList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [health, setHealth] = useState<{ status: string; version: string } | null>(null);

  const load = useCallback(async () => {
    if (status !== 'authenticated') return;
    setLoading(true); setError('');
    try {
      const [cases, service] = await Promise.all([investigationsApi.list({ page: 1, limit: 100 }), healthApi.check().catch(() => null)]);
      setData(cases); setHealth(service);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load investigations.'); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { if (status === 'authenticated') void load(); else if (status === 'unauthenticated') setLoading(false); }, [status, load]);

  const stats = useMemo(() => {
    const cases = data?.investigations || [];
    return { total: data?.total || 0, processing: cases.filter((item) => item.status === 'processing').length, completed: cases.filter((item) => item.status === 'completed').length, failed: cases.filter((item) => item.status === 'failed').length };
  }, [data]);
  const chartData = useMemo(() => {
    const cases = data?.investigations || [];
    return ['created','processing','completed','failed','cancelled'].map((name) => ({ name, value: cases.filter((item) => item.status === name).length })).filter((item) => item.value > 0);
  }, [data]);

  if (status === 'unauthenticated') return <AccessRequired feature="the command center" />;
  return (
    <AppShell eyebrow="INVESTIGATION COMMAND CENTER" title="Follow every case from evidence to outcome." description="Live counts and case states come from your investigation service. No sample investigations are inserted." action={<Link href="/investigations/new" className="btn-primary"><Plus className="size-4"/>New investigation</Link>}>
      {status === 'loading' || loading ? <PageLoader label="Loading your investigations…" /> : error ? <ErrorState error={error} retry={() => void load()} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total investigations" value={stats.total} detail="All cases in your account" icon={Files} tone="blue"/><StatCard label="Processing" value={stats.processing} detail="Among loaded cases" icon={Clock3} tone="cyan"/><StatCard label="Completed" value={stats.completed} detail="Among loaded cases" icon={CheckCircle2} tone="green"/><StatCard label="Needs attention" value={stats.failed} detail="Failed among loaded cases" icon={AlertTriangle} tone="red"/></div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_.85fr]">
            <section className="app-panel overflow-hidden !p-0" aria-labelledby="recent-cases-title"><div className="flex items-center justify-between border-b border-white/[.08] p-5 sm:p-6"><div><p className="eyebrow">LATEST ACTIVITY</p><h2 id="recent-cases-title" className="display-title mt-2 text-xl">Recent investigations</h2></div><Link href="/investigations" className="btn-ghost !min-h-9 !px-3 text-xs">View all <ArrowRight className="size-3.5"/></Link></div>{!data?.investigations.length ? <div className="p-5"><EmptyState title="No investigations yet" description="Create your first case to upload evidence and begin a real analysis workflow." action={<Link href="/investigations/new" className="btn-primary">Create investigation <ArrowRight className="size-4"/></Link>} /></div> : <div className="divide-y divide-white/[.06]">{data.investigations.slice(0,6).map((item) => <Link key={item.id} href={`/investigations/${item.id}`} className="group flex items-center gap-4 p-4 transition hover:bg-white/[.025] sm:px-6"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-electric/10"><FileSearch className="size-4 text-cyan"/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{item.title}</p><p className="mt-1 text-xs text-muted">{item.media_count} media · {item.evidence_count} evidence · {relativeTime(item.created_at)}</p></div><StatusBadge status={item.status}/><ArrowRight className="hidden size-4 text-muted transition group-hover:translate-x-1 group-hover:text-cyan sm:block"/></Link>)}</div>}</section>
            <div className="space-y-6"><section className="app-panel"><p className="eyebrow">CASE DISTRIBUTION</p><h2 className="display-title mt-2 text-xl">Loaded case states</h2>{chartData.length ? <><StatusChart data={chartData}/><div className="flex flex-wrap justify-center gap-3">{chartData.map((item)=><span key={item.name} className="text-xs capitalize text-muted">{item.name}: <strong className="text-secondary">{item.value}</strong></span>)}</div></> : <div className="flex h-[240px] items-center justify-center text-center text-sm text-muted">Chart appears after your first case.</div>}</section><section className="app-panel"><div className="flex items-center justify-between"><div><p className="eyebrow">SERVICE STATUS</p><h2 className="display-title mt-2 text-xl">Investigation API</h2></div><span className={cn('grid size-9 place-items-center rounded-xl', health ? 'bg-emerald-300/10 text-emerald-300' : 'bg-red-300/10 text-red-300')}><Server className="size-4"/></span></div><div className="mt-5 rounded-xl border border-white/[.08] bg-midnight/40 p-4"><div className="flex items-center gap-2 text-sm"><span className={cn('size-2 rounded-full', health ? 'bg-emerald-300' : 'bg-red-300')}/>{health ? `Connected · ${health.version}` : 'Not reachable'}</div><p className="mt-2 break-all font-mono text-[10px] text-muted">{API_BASE_URL}</p></div><button onClick={() => void load()} className="btn-ghost mt-3 !min-h-9 !px-2 text-xs"><RefreshCw className="size-3.5"/>Refresh service data</button></section></div>
          </div>
          <section className="mt-6 grid gap-4 md:grid-cols-3">{[{ icon: Plus, title: 'Open a new case', text: 'Create an investigation and preserve your first evidence file.', href: '/investigations/new', action: 'Start investigation' },{ icon: Activity, title: 'Review case history', text: 'Open actual analysis jobs, detector results, and evidence items.', href: '/investigations', action: 'View investigations' },{ icon: ShieldCheck, title: 'Inspect methodology', text: 'See what is implemented and which integrations still need configuration.', href: '/technology', action: 'Read methodology' }].map((item)=><Link key={item.title} href={item.href} className="app-panel group transition hover:-translate-y-0.5 hover:border-cyan/20"><item.icon className="size-5 text-cyan"/><h3 className="display-title mt-4 text-lg">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{item.text}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-cyan">{item.action}<ArrowRight className="size-3.5 transition group-hover:translate-x-1"/></span></Link>)}</section>
        </>
      )}
    </AppShell>
  );
}
function StatCard({ label, value, detail, icon: Icon, tone }: { label: string; value: number; detail: string; icon: typeof Files; tone: 'blue' | 'cyan' | 'green' | 'red' }) { const tones = { blue: 'bg-electric/10 text-electric', cyan: 'bg-cyan/10 text-cyan', green: 'bg-emerald-300/10 text-emerald-300', red: 'bg-red-300/10 text-red-300' }; return <div className="app-panel relative overflow-hidden"><div className="absolute -right-8 -top-8 size-24 rounded-full bg-electric/[.035] blur-2xl"/><div className="relative flex items-start justify-between"><div><p className="text-xs font-medium text-muted">{label}</p><p className="display-title mt-3 text-4xl">{value.toLocaleString()}</p><p className="mt-2 text-[11px] text-muted">{detail}</p></div><span className={cn('grid size-10 place-items-center rounded-xl', tones[tone])}><Icon className="size-5"/></span></div></div>; }
