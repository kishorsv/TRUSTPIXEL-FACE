import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="min-h-screen bg-midnight-950 flex items-center justify-center">
      <div className="text-center">
        <motion.div
          className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center shadow-glow-lg"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <Zap className="w-10 h-10 text-white" />
        </motion.div>
        <motion.h1
          className="text-display-md font-display text-white mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          TRUSTPIXEL
        </motion.h1>
        <motion.p
          className="text-body-lg text-deep-400 mb-8 max-w-md mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          Loading digital forensics workspace...
        </motion.p>
        <motion.div
          className="w-48 mx-auto h-2 bg-deep-800 rounded-full overflow-hidden"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-electric-500 to-violet-500 rounded-full"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </div>
    </div>
  );
}

export function ComponentLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 gap-4">
      <motion.div
        className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      >
        <Zap className="w-6 h-6 text-white" />
      </motion.div>
      <p className="text-body-md text-deep-400">{message}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-panel p-6 animate-pulse">
      <div className="space-y-4">
        <div className="h-6 w-3/4 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-xl" />
        <div className="h-4 w-full bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-lg" />
        <div className="h-4 w-5/6 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-lg" />
        <div className="h-4 w-4/6 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-lg" />
        <div className="pt-4 flex gap-3">
          <div className="h-10 w-24 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-lg" />
          <div className="h-10 w-24 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonTable(rows = 5) {
  return (
    <div className="glass-panel overflow-hidden">
      <div className="p-6 border-b border-glass-border">
        <div className="h-6 w-1/4 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-xl" />
      </div>
      <div className="divide-y divide-glass-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-6 grid grid-cols-4 gap-4 items-center">
            <div className="h-4 w-24 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded" />
            <div className="h-4 w-32 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded" />
            <div className="h-6 w-20 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-full" />
            <div className="h-4 w-16 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonChart(height = 300) {
  return (
    <div className="glass-panel p-6" style={{ height }}>
      <div className="h-6 w-1/3 bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-xl mb-6" />
      <div className="h-full bg-gradient-to-r from-deep-800 via-deep-700 to-deep-800 bg-[length:200%_100%] animate-shimmer rounded-xl" />
    </div>
  );
}