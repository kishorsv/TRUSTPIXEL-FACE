import { CheckCircle2, CircleDashed, Wrench } from 'lucide-react';

export function IntegrationStatus({ ready, configured, planned }: { ready: string[]; configured: string[]; planned?: string[] }) {
  const groups = [
    { title: 'Available in the current codebase', items: ready, icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-300/10' },
    { title: 'Requires external service or model configuration', items: configured, icon: Wrench, color: 'text-amber-300', bg: 'bg-amber-300/10' },
    ...(planned ? [{ title: 'Not implemented yet', items: planned, icon: CircleDashed, color: 'text-muted', bg: 'bg-white/5' }] : []),
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {groups.map((group) => <div key={group.title} className="app-panel"><div className="flex items-center gap-2"><span className={`grid size-7 place-items-center rounded-lg ${group.bg}`}><group.icon className={`size-4 ${group.color}`} /></span><h3 className="text-sm font-semibold text-ink">{group.title}</h3></div><ul className="mt-4 space-y-3">{group.items.map((item) => <li key={item} className="flex gap-2 text-sm leading-6 text-secondary"><span className="mt-2.5 size-1 shrink-0 rounded-full bg-muted" />{item}</li>)}</ul></div>)}
    </div>
  );
}
