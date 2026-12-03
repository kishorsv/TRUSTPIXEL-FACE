'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, ChevronRight, LayoutDashboard, LogOut, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { MotionShell } from '@/components/motion/motion-shell';
import { SiteHeader } from '@/components/site/site-header';
import { useAuth } from '@/components/auth/auth-provider';
import { cn } from '@/lib/utils';

const appNav = [
  { label: 'Command center', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Investigations', href: '/investigations' },
  { label: 'Model methodology', href: '/technology' },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function AppShell({ children, eyebrow, title, description, action }: { children: ReactNode; eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  return (
    <MotionShell>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pb-16 pt-28">
        <div className="site-container">
          <div className="mb-6 flex flex-col gap-6 border-b border-white/[.08] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="eyebrow">{eyebrow}</p><h1 className="display-title mt-3 text-3xl sm:text-4xl">{title}</h1>{description && <p className="mt-3 max-w-2xl text-sm leading-6 text-secondary">{description}</p>}</div>
            <div className="flex flex-wrap items-center gap-3">{action}<div className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/[.025] py-1.5 pl-4 pr-1.5 md:flex"><span className="max-w-[160px] truncate text-xs text-secondary">{user?.email}</span><button onClick={async()=>{await signOut();router.push('/');}} className="icon-button !size-9" aria-label="Sign out"><LogOut className="size-4"/></button></div></div>
          </div>
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2" aria-label="Workspace navigation">
            {appNav.map((item) => { const active = item.href === '/investigations' ? pathname.startsWith('/investigations') && pathname !== '/investigations/new' : pathname === item.href; return <Link key={item.href} href={item.href} className={cn('inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-medium transition', active ? 'bg-electric/15 text-cyan ring-1 ring-electric/20' : 'text-muted hover:bg-white/[.04] hover:text-secondary')}>{item.icon && <item.icon className="size-3.5"/>}{item.label}{active && <ChevronRight className="size-3"/>}</Link>; })}
            <Link href="/investigations/new" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-cyan/15 bg-cyan/[.04] px-4 text-xs font-medium text-cyan">New investigation <ArrowUpRight className="size-3.5"/></Link>
          </div>
          {children}
        </div>
      </main>
    </MotionShell>
  );
}
