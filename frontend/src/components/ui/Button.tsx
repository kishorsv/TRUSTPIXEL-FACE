import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-300 ease-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
      primary: 'bg-electric-600 text-white hover:bg-electric-500 active:bg-electric-700 focus-visible:ring-electric-500 shadow-[0_4px_20px_rgba(57,135,255,0.3)] hover:shadow-[0_6px_30px_rgba(57,135,255,0.4)]',
      secondary: 'bg-deep-800 text-white border border-deep-600 hover:bg-deep-700 active:bg-deep-600 focus-visible:ring-deep-500',
      ghost: 'bg-transparent text-deep-300 hover:bg-deep-800 hover:text-white active:bg-deep-700 focus-visible:ring-deep-500',
      danger: 'bg-coral-600 text-white hover:bg-coral-500 active:bg-coral-700 focus-visible:ring-coral-500 shadow-[0_4px_20px_rgba(234,88,12,0.3)]',
      success: 'bg-emerald-600 text-white hover:bg-emerald-500 active:bg-emerald-700 focus-visible:ring-emerald-500',
      outline: 'border-2 border-electric-500 text-electric-400 hover:bg-electric-500/10 active:bg-electric-500/20 focus-visible:ring-electric-500',
    };

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-body-xs gap-1.5',
      md: 'px-5 py-2.5 text-body-sm gap-2',
      lg: 'px-7 py-3.5 text-body-md gap-2.5',
      icon: 'p-2.5',
    };

    return (
      <button
        ref={ref}
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], fullWidth && 'w-full', className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'children'> {
  'aria-label': string;
  children: React.ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, 'aria-label': ariaLabel, children, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        size="icon"
        className={cn('p-2.5', className)}
        aria-label={ariaLabel}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

IconButton.displayName = 'IconButton';