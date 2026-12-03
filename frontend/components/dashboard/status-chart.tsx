'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const colors: Record<string, string> = { completed: '#5eeab5', processing: '#39DFFF', created: '#B18CFF', failed: '#ff8b91', cancelled: '#6E7891' };

export function StatusChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-[240px] w-full" aria-label="Investigation status chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={4} stroke="none">{data.map((entry)=><Cell key={entry.name} fill={colors[entry.name] || '#318BFF'} />)}</Pie><Tooltip contentStyle={{ background: '#10182B', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, color: '#F4F7FF', fontSize: 12 }} /></PieChart>
      </ResponsiveContainer>
    </div>
  );
}
