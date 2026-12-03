import { cn } from '@/lib/utils';

export function SectionHeading({ eyebrow, title, copy, align = 'left' }: { eyebrow: string; title: string; copy?: string; align?: 'left' | 'center' }) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display-title mt-4 text-3xl leading-[1.08] sm:text-4xl lg:text-[52px]">{title}</h2>
      {copy && <p className="body-copy mt-5">{copy}</p>}
    </div>
  );
}
