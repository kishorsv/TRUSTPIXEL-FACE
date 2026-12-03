import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'info';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  dotColor?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'neutral',
      size = 'md',
      dot = false,
      dotColor,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors';

    const variantClasses = {
      primary: 'bg-electric-500/20 text-electric-300 border-electric-500/30',
      success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      warning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      danger: 'bg-coral-500/20 text-coral-300 border-coral-500/30',
      neutral: 'bg-deep-700 text-deep-300 border-deep-600',
      info: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    };

    const sizeClasses = {
      sm: 'px-2 py-0.5 text-[0.65rem] gap-1',
      md: 'px-3 py-1 text-caption gap-1.5',
      lg: 'px-4 py-1.5 text-body-sm gap-2',
    };

    return (
      <span
        ref={ref}
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
        {...props}
      >
        {dot && (
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: dotColor || 'currentColor' }}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

// Status-specific badges
export const StatusBadge = ({ status }: { status: string }) => {
  const config: Record<string, { variant: BadgeProps['variant']; label: string; dot?: boolean }> = {
    queued: { variant: 'neutral', label: 'Queued' },
    processing: { variant: 'primary', label: 'Processing', dot: true },
    completed: { variant: 'success', label: 'Completed', dot: true },
    failed: { variant: 'danger', label: 'Failed', dot: true },
    cancelled: { variant: 'neutral', label: 'Cancelled' },
    created: { variant: 'info', label: 'Created' },
    verified: { variant: 'success', label: 'Verified', dot: true },
    inconclusive: { variant: 'warning', label: 'Inconclusive' },
    manipulation: { variant: 'danger', label: 'Manipulation Indicators' },
    no_credential: { variant: 'neutral', label: 'No Credential' },
  };

  const cfg = config[status] || { variant: 'neutral', label: status };
  return <Badge variant={cfg.variant} dot={cfg.dot}>{cfg.label}</Badge>;
};

export const SeverityBadge = ({ severity }: { severity: string }) => {
  const config: Record<string, { variant: BadgeProps['variant']; label: string }> = {
    critical: { variant: 'danger', label: 'Critical' },
    high: { variant: 'danger', label: 'High' },
    medium: { variant: 'warning', label: 'Medium' },
    low: { variant: 'info', label: 'Low' },
    info: { variant: 'primary', label: 'Info' },
  };

  const cfg = config[severity] || { variant: 'neutral', label: severity };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
};