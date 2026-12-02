import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';
import { motion } from 'framer-motion';

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value,
      max = 100,
      showLabel = false,
      label,
      variant = 'default',
      size = 'md',
      animated = true,
      children,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const variantClasses = {
      default: 'bg-gradient-to-r from-electric-500 to-violet-500',
      success: 'bg-emerald-500',
      warning: 'bg-amber-500',
      danger: 'bg-coral-500',
      info: 'bg-violet-500',
    };

    const sizeClasses = {
      sm: 'h-1.5',
      md: 'h-2',
      lg: 'h-3',
    };

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {(label || showLabel) && (
          <div className="flex items-center justify-between mb-2">
            <span className="text-body-sm font-medium text-deep-300">{label}</span>
            {showLabel && <span className="text-body-sm font-mono text-electric-400">{Math.round(percentage)}%</span>}
          </div>
        )}
        <div className={cn('relative w-full bg-deep-800 rounded-full overflow-hidden', sizeClasses[size])}>
          <motion.div
            className={cn('h-full rounded-full transition-all duration-500 ease-expo', variantClasses[variant])}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={animated ? { duration: 0.8, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
            style={{ width: `${percentage}%` }}
            role="progressbar"
            aria-valuenow={Math.round(percentage)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
          />
          {percentage > 0 && percentage < 100 && animated && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          )}
        </div>
        {children}
      </div>
    );
  }
);

Progress.displayName = 'Progress';

interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      className,
      value,
      max = 100,
      size = 64,
      strokeWidth = 4,
      showLabel = true,
      label,
      variant = 'default',
      children,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    const variantColors = {
      default: 'from-electric-500 to-violet-500',
      success: 'from-emerald-500 to-emerald-400',
      warning: 'from-amber-500 to-amber-400',
      danger: 'from-coral-500 to-coral-400',
    };

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex items-center justify-center', className)}
        style={{ width: size, height: size }}
        {...props}
      >
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            className="text-deep-800"
            strokeWidth={strokeWidth}
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <motion.circle
            className={cn('transition-all duration-500 ease-expo', `bg-gradient-to-r ${variantColors[variant]}`)}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            stroke="url(#gradient)"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: offset,
            }}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              {variant === 'default' && (
                <>
                  <stop offset="0%" stopColor="#3987FF" />
                  <stop offset="100%" stopColor="#875BFF" />
                </>
              )}
              {variant === 'success' && (
                <>
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </>
              )}
              {variant === 'warning' && (
                <>
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </>
              )}
              {variant === 'danger' && (
                <>
                  <stop offset="0%" stopColor="#ea580c" />
                  <stop offset="100%" stopColor="#fb923c" />
                </>
              )}
            </linearGradient>
          </defs>
        </svg>
        {(showLabel || label) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {showLabel && (
              <span className="text-heading-sm font-display font-mono text-white">
                {Math.round(percentage)}%
              </span>
            )}
            {label && <span className="text-caption text-deep-400 mt-1">{label}</span>}
          </div>
        )}
        {children}
      </div>
    );
  }
);

CircularProgress.displayName = 'CircularProgress';

interface StepProgressProps {
  steps: Array<{ label: string; description?: string; completed?: boolean; current?: boolean; error?: boolean }>;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function StepProgress({
  steps,
  orientation = 'horizontal',
  className,
}: StepProgressProps) {
  return (
    <div className={cn('relative', className)}>
      {orientation === 'horizontal' ? (
        <div className="flex items-start">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center flex-1 relative">
              {/* Connecting line */}
              {index < steps.length - 1 && (
                <div className="absolute top-3 left-1/2 w-full h-0.5 -translate-x-1/2 z-0" />
              )}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={cn(
                    'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300',
                    step.error
                      ? 'border-coral-500 bg-coral-500/20'
                      : step.completed
                      ? 'border-emerald-500 bg-emerald-500'
                      : step.current
                      ? 'border-electric-500 bg-electric-500/20 ring-4 ring-electric-500/20'
                      : 'border-deep-600 bg-deep-800'
                  )}
                >
                  {step.completed && !step.error && (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {step.error && (
                    <svg className="w-3.5 h-3.5 text-coral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  {!step.completed && !step.error && (
                    <span className="text-caption font-mono text-deep-400">{index + 1}</span>
                  )}
                </div>
                <div className="mt-3 text-center w-full px-2">
                  <p className={cn('text-body-sm font-medium', step.current ? 'text-white' : 'text-deep-300')}>
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="text-body-xs text-deep-500 mt-0.5 truncate">{step.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-4 relative">
              <div className="relative flex-shrink-0">
                {index < steps.length - 1 && (
                  <div className="absolute top-6 left-2.5 w-0.5 h-full z-0" />
                )}
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 relative z-10',
                    step.error
                      ? 'border-coral-500 bg-coral-500/20'
                      : step.completed
                      ? 'border-emerald-500 bg-emerald-500'
                      : step.current
                      ? 'border-electric-500 bg-electric-500/20 ring-4 ring-electric-500/20'
                      : 'border-deep-600 bg-deep-800'
                  )}
                >
                  {step.completed && !step.error && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {step.error && (
                    <svg className="w-3 h-3 text-coral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  {!step.completed && !step.error && (
                    <span className="text-caption font-mono text-deep-400">{index + 1}</span>
                  )}
                </div>
              </div>
              <div className="flex-1 pt-1">
                <p className={cn('text-body-sm font-medium', step.current ? 'text-white' : 'text-deep-300')}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-body-xs text-deep-500 mt-0.5">{step.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}