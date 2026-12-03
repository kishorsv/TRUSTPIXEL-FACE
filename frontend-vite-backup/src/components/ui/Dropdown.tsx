import { Fragment, ReactNode, useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';
import { Portal } from './Portal';

interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  dividerAfter?: boolean;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
}

export function Dropdown({ trigger, items, align = 'right', className }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <Fragment>
      <span ref={triggerRef} className={className}>
        {typeof trigger === 'function' ? trigger({ isOpen, onClick: () => setIsOpen(!isOpen) }) : trigger}
      </span>

      <AnimatePresence>
        {isOpen && (
          <Portal>
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              ref={dropdownRef}
              className={cn(
                'fixed z-50 glass-panel-strong rounded-xl shadow-glass-lg border border-glass-border min-w-[180px] py-1',
                align === 'right' ? 'right-0' : 'left-0'
              )}
              onKeyDown={handleKeyDown}
              role="menu"
              style={{
                top: triggerRef.current?.getBoundingClientRect().bottom,
                left: align === 'left' ? triggerRef.current?.getBoundingClientRect().left : undefined,
                right: align === 'right' ? window.innerWidth - (triggerRef.current?.getBoundingClientRect().right || 0) : undefined,
              }}
            >
              {items.map((item, index) => (
                <Fragment key={index}>
                  <button
                    onClick={() => {
                      if (!item.disabled) {
                        item.onClick();
                        setIsOpen(false);
                      }
                    }}
                    disabled={item.disabled}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-body-sm transition-colors',
                      'focus:outline-none focus:bg-electric-500/10',
                      item.danger
                        ? 'text-coral-400 hover:bg-coral-500/10'
                        : 'text-deep-300 hover:bg-deep-800/50 hover:text-white',
                      item.disabled && 'opacity-40 cursor-not-allowed'
                    )}
                    role="menuitem"
                    tabIndex={-1}
                  >
                    {item.icon && <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>}
                    {item.label}
                  </button>
                  {item.dividerAfter && index < items.length - 1 && (
                    <hr className="border-glass-border my-1" role="separator" />
                  )}
                </Fragment>
              ))}
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    </Fragment>
  );
}

interface DropdownTriggerProps {
  children: ReactNode;
  'aria-label'?: string;
  className?: string;
}

export function DropdownTrigger({ children, 'aria-label': ariaLabel, className, ...props }: DropdownTriggerProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center gap-2 px-3 py-2 bg-deep-800/50 border border-deep-700 rounded-xl text-body-sm text-deep-300 hover:bg-deep-800 hover:text-white hover:border-deep-600 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950',
        className
      )}
      aria-label={ariaLabel}
      aria-haspopup="true"
      aria-expanded="false"
      {...props}
    >
      {children}
    </button>
  );
}