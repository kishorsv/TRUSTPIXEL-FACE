import type { ReactNode } from 'react';
import { MotionShell } from '@/components/motion/motion-shell';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export function PublicPageShell({ children, footer = true }: { children: ReactNode; footer?: boolean }) {
  return (
    <MotionShell>
      <SiteHeader />
      <main id="main-content">{children}</main>
      {footer && <SiteFooter />}
    </MotionShell>
  );
}
