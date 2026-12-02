import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Home, Search, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function NotFound() {
  return (
    <div className="min-h-screen bg-midnight-950 flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-electric-500/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-md"
      >
        <motion.div
          className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center shadow-glow-lg"
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Zap className="w-12 h-12 text-white" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-display-xl font-display text-white mb-4"
        >
          404
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-display-md font-display text-white mb-4"
        >
          Page Not Found
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-body-lg text-deep-300 mb-8 max-w-md mx-auto"
        >
          The investigation path you're looking for doesn't exist. It may have been moved or deleted.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link to="/dashboard">
            <Button leftIcon={<Home className="w-4 h-4" />}>
              Go to Dashboard
            </Button>
          </Link>
          <Link to="/">
            <Button variant="outline" leftIcon={<Search className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-12"
        >
          <Card variant="glass" className="p-6">
            <p className="text-body-sm text-deep-400 mb-4">Quick Actions</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/investigations/new" className="btn-ghost btn-sm">
                <RotateCcw className="w-4 h-4 mr-2" />
                New Investigation
              </Link>
              <Link to="/investigations" className="btn-ghost btn-sm">
                View History
              </Link>
              <Link to="/transparency" className="btn-ghost btn-sm">
                Model Transparency
              </Link>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}