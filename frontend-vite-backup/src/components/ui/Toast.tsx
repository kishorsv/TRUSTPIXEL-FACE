import { ReactNode, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'default';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
  persistent?: boolean;
}

interface ToastProps {
  toast: Toast;
  onClose: (id: string) => void;
}

const icons: Record<ToastType, ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  error: <AlertCircle className="w-5 h-5 text-coral-500" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-500" />,
  info: <Info className="w-5 h-5 text-electric-500" />,
  default: <Info className="w-5 h-5 text-violet-500" />,
};

const borderColors: Record<ToastType, string> = {
  success: 'border-emerald-500/30',
  error: 'border-coral-500/30',
  warning: 'border-amber-500/30',
  info: 'border-electric-500/30',
  default: 'border-violet-500/30',
};

export function ToastItem({ toast, onClose }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = () => {
    if (toast.persistent) return;
    setIsExiting(true);
    setTimeout(() => onClose(toast.id), 200);
  };

  useEffect(() => {
    if (toast.persistent || toast.duration === 0) return;

    const timer = setTimeout(() => {
      handleClose();
    }, toast.duration || 4000);

    return () => clearTimeout(timer);
  }, [toast.duration, toast.persistent, toast.id, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className={cn(
        'glass-panel-strong rounded-xl p-4 shadow-glass-lg border min-w-[320px] max-w-md flex gap-3',
        borderColors[toast.type],
        isExiting && 'opacity-0'
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-body-sm font-medium text-white">{toast.title}</p>
        {toast.message && (
          <p className="text-body-xs text-deep-400 mt-0.5">{toast.message}</p>
        )}
        {toast.action && (
          <button
            onClick={() => {
              toast.action!.onClick();
              onClose(toast.id);
            }}
            className="mt-2 text-body-xs font-medium text-electric-400 hover:text-electric-300 underline underline-offset-2"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      {!toast.persistent && (
        <button
          onClick={handleClose}
          className="flex-shrink-0 p-1 rounded-lg text-deep-500 hover:text-white hover:bg-deep-800/50 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}

interface ToasterProps {
  toasts: Toast[];
  onClose: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  maxToasts?: number;
}

const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
};

export function Toaster({ toasts, onClose, position = 'top-right', maxToasts = 5 }: ToasterProps) {
  const visibleToasts = toasts.slice(-maxToasts);

  return (
    <AnimatePresence>
      <div
        className={cn(
          'fixed z-[100] flex flex-col gap-3 pointer-events-none',
          positionClasses[position]
        )}
        aria-live="polite"
        aria-atomic="true"
      >
        {visibleToasts.map((toast) => (
          <motion.div key={toast.id} layout>
            <ToastItem toast={toast} onClose={onClose} />
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
}

// Hook for using toasts
import { createContext, useContext, ReactNode } from 'react';

interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = crypto.randomUUID();
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      <Toaster toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

// Convenience functions
export const toast = {
  success: (title: string, message?: string, options?: Partial<Toast>) =>
    useToast().addToast({ type: 'success', title, message, ...options }),
  error: (title: string, message?: string, options?: Partial<Toast>) =>
    useToast().addToast({ type: 'error', title, message, ...options }),
  warning: (title: string, message?: string, options?: Partial<Toast>) =>
    useToast().addToast({ type: 'warning', title, message, ...options }),
  info: (title: string, message?: string, options?: Partial<Toast>) =>
    useToast().addToast({ type: 'info', title, message, ...options }),
  default: (title: string, message?: string, options?: Partial<Toast>) =>
    useToast().addToast({ type: 'default', title, message, ...options }),
};