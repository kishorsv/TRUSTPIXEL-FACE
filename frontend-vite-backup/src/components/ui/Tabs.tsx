import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';

interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  badge?: string | number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
  fullWidth?: boolean;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'default',
  className,
  fullWidth = false,
}: TabsProps) {
  const variantStyles = {
    default: '',
    pills: 'bg-deep-800/50 p-1 rounded-xl',
    underline: 'border-b border-glass-border',
  };

  const tabStyles = {
    default: 'px-4 py-2.5 rounded-lg',
    pills: 'px-4 py-2 rounded-lg',
    underline: 'px-4 py-3 -mb-px',
  };

  const activeStyles = {
    default: 'bg-electric-500/10 text-electric-400 border border-electric-500/20',
    pills: 'bg-electric-500/20 text-electric-400 shadow-[0_2px_8px_rgba(57,135,255,0.2)]',
    underline: 'text-white border-b-2 border-electric-500',
  };

  const inactiveStyles = {
    default: 'text-deep-400 hover:text-white hover:bg-deep-800/50',
    pills: 'text-deep-400 hover:text-white hover:bg-deep-700/50',
    underline: 'text-deep-400 hover:text-white',
  };

  return (
    <div className={cn('w-full', className)} role="tablist" aria-orientation="horizontal">
      <div className={cn('flex gap-1', variantStyles[variant], fullWidth && 'w-full')}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => !tab.disabled && onChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'flex items-center gap-2 font-medium text-body-sm transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950',
              tabStyles[variant],
              activeTab === tab.id ? activeStyles[variant] : inactiveStyles[variant],
              tab.disabled && 'opacity-40 cursor-not-allowed',
              fullWidth && 'flex-1 justify-center'
            )}
          >
            {tab.icon && <span className="w-4 h-4 flex-shrink-0">{tab.icon}</span>}
            {tab.label}
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-[0.6rem] font-mono bg-deep-700 text-deep-300 rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tabs.map((tab) => (
          <motion.div
            key={tab.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn('mt-6', activeTab !== tab.id && 'hidden')}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            tabIndex={0}
          >
            {tab.id === activeTab ? tab.children : null}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// Need to add children to TabItem for this to work properly
// Let's create a simpler version that works with separate tab panels

interface SimpleTabsProps {
  tabs: Array<{ id: string; label: string; icon?: ReactNode; disabled?: boolean; badge?: string | number }>;
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
  fullWidth?: boolean;
  children: ReactNode;
}

export function SimpleTabs({
  tabs,
  activeTab,
  onChange,
  variant = 'default',
  className,
  fullWidth = false,
  children,
}: SimpleTabsProps) {
  const variantStyles = {
    default: '',
    pills: 'bg-deep-800/50 p-1 rounded-xl',
    underline: 'border-b border-glass-border',
  };

  const tabStyles = {
    default: 'px-4 py-2.5 rounded-lg',
    pills: 'px-4 py-2 rounded-lg',
    underline: 'px-4 py-3 -mb-px',
  };

  const activeStyles = {
    default: 'bg-electric-500/10 text-electric-400 border border-electric-500/20',
    pills: 'bg-electric-500/20 text-electric-400 shadow-[0_2px_8px_rgba(57,135,255,0.2)]',
    underline: 'text-white border-b-2 border-electric-500',
  };

  const inactiveStyles = {
    default: 'text-deep-400 hover:text-white hover:bg-deep-800/50',
    pills: 'text-deep-400 hover:text-white hover:bg-deep-700/50',
    underline: 'text-deep-400 hover:text-white',
  };

  return (
    <div className={cn('w-full', className)} role="tablist" aria-orientation="horizontal">
      <div className={cn('flex gap-1', variantStyles[variant], fullWidth && 'w-full')}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => !tab.disabled && onChange(tab.id)}
            disabled={tab.disabled}
            className={cn(
              'flex items-center gap-2 font-medium text-body-sm transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950',
              tabStyles[variant],
              activeTab === tab.id ? activeStyles[variant] : inactiveStyles[variant],
              tab.disabled && 'opacity-40 cursor-not-allowed',
              fullWidth && 'flex-1 justify-center'
            )}
          >
            {tab.icon && <span className="w-4 h-4 flex-shrink-0">{tab.icon}</span>}
            {tab.label}
            {tab.badge && (
              <span className="px-1.5 py-0.5 text-[0.6rem] font-mono bg-deep-700 text-deep-300 rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-6" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {children}
      </div>
    </div>
  );
}