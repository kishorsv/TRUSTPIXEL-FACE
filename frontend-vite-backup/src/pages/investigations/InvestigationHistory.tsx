import { Link, useState } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, FolderOpen, Search, Filter, Plus, Video, FileText, Clock, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { SimpleTabs } from '@/components/ui/Tabs'
import { formatRelativeTime, formatBytes } from '@/utils/cn'
import { cn } from '@/utils/cn'

const mockInvestigations = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Suspicious Video Analysis - Case #2024-001',
    description: 'Investigate viral video from social media',
    status: 'completed',
    created_at: '2024-01-15T10:30:00Z',
    media_count: 1,
    evidence_count: 3,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    title: 'Image Authenticity Check - Product Photo',
    description: 'Verify product image for e-commerce listing',
    status: 'completed',
    created_at: '2024-01-10T14:20:00Z',
    media_count: 1,
    evidence_count: 2,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    title: 'Audio Deepfake Detection - Phone Call',
    description: 'Analyze suspicious phone recording',
    status: 'processing',
    created_at: '2024-01-14T09:15:00Z',
    media_count: 1,
    evidence_count: 0,
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    title: 'Multi-Modal Investigation - News Clip',
    description: 'Full analysis of news segment',
    status: 'failed',
    created_at: '2024-01-08T16:45:00Z',
    media_count: 2,
    evidence_count: 0,
  },
]

const statusConfig = {
  created: { label: 'Created', color: 'violet' },
  processing: { label: 'Processing', color: 'electric' },
  completed: { label: 'Completed', color: 'emerald' },
  failed: { label: 'Failed', color: 'coral' },
  cancelled: { label: 'Cancelled', color: 'deep' },
}

export function InvestigationHistory() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'processing' | 'completed' | 'failed'>('all')

  const filteredInvestigations = mockInvestigations.filter(inv => {
    const matchesSearch = inv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         inv.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 animate-in">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <Link to="/investigations/new">
              <Button leftIcon={<Plus className="w-4 h-4" />}>
                New Investigation
              </Button>
            </Link>
            <h1 className="text-display-md font-display text-white mt-4">Investigation History</h1>
            <p className="text-body-md text-deep-300">All your past investigations</p>
          </div>
        </div>
      </motion.div>

      {/* Search & Filter */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
        <Card variant="glass">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-deep-500" />
              <input
                type="search"
                placeholder="Search investigations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-deep-900/50 border border-deep-700 rounded-xl text-white placeholder-deep-500 focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20"
              />
            </div>
            <div className="flex gap-2">
              <SimpleTabs
                tabs={[
                  { id: 'all', label: 'All', badge: mockInvestigations.length },
                  { id: 'processing', label: 'Processing', badge: mockInvestigations.filter(i => i.status === 'processing').length },
                  { id: 'completed', label: 'Completed', badge: mockInvestigations.filter(i => i.status === 'completed').length },
                  { id: 'failed', label: 'Failed', badge: mockInvestigations.filter(i => i.status === 'failed').length },
                ]}
                activeTab={statusFilter}
                onChange={setStatusFilter}
                variant="pills"
              >
                <div />
              </SimpleTabs>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Investigations List */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        {filteredInvestigations.length === 0 ? (
          <Card variant="glass" className="py-12 text-center">
            <FolderOpen className="w-16 h-16 mx-auto text-deep-500 mb-4" />
            <h3 className="text-heading-lg text-white mb-2">No investigations found</h3>
            <p className="text-body-md text-deep-400 mb-6">
              {searchQuery || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria' 
                : 'Create your first investigation to get started'}
            </p>
            <Link to="/investigations/new">
              <Button leftIcon={<Plus className="w-4 h-4" />}>
                Create Investigation
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredInvestigations.map((inv) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * filteredInvestigations.indexOf(inv) }}
              >
                <Link to={`/investigations/${inv.id}`} className="block">
                  <Card variant="interactive" className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-heading-md text-white truncate">{inv.title}</h3>
                          <StatusBadge status={inv.status} />
                        </div>
                        <p className="text-body-sm text-deep-400 mb-2 truncate">{inv.description}</p>
                        <div className="flex flex-wrap gap-4 text-body-xs text-deep-500">
                          <span className="flex items-center gap-1">
                            <Video className="w-3 h-3" />
                            {inv.media_count} media
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {inv.evidence_count} evidence
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(inv.created_at)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <ArrowRight className="w-5 h-5 text-deep-500" />
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as keyof typeof statusConfig] || { label: status, color: 'deep' }
  const colorMap = {
    electric: 'bg-electric-500/20 text-electric-400 border-electric-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    coral: 'bg-coral-500/20 text-coral-400 border-coral-500/30',
    violet: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    deep: 'bg-deep-700 text-deep-300 border-deep-600',
  }
  return (
    <span className={cn('px-3 py-1 rounded-full text-caption font-medium border', colorMap[config.color as keyof typeof colorMap] || colorMap.deep)}>
      {config.label}
    </span>
  )
}

import { useState } from 'react'
import { Video, FileText, Clock, RotateCcw } from 'lucide-react'
import { StatusBadge as SB } from '@/components/ui/Badge'
const StatusBadge = SB