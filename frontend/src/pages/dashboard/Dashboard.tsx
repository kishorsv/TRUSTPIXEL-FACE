import { Link, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  FolderOpen,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Download,
  Eye,
  Trash2,
  Zap as ZapIcon,
  Video,
  Image,
  Mic,
  FileText,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, StatusBadge, SeverityBadge } from '@/components/ui/Badge';
import { Progress, StepProgress } from '@/components/ui/Progress';
import { Tabs, SimpleTabs } from '@/components/ui/Tabs';
import { Dropdown, DropdownTrigger } from '@/components/ui/Dropdown';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { SkeletonCard, SkeletonTable } from '@/components/ui/PageLoader';
import { investigationsApi } from '@/services/api';
import { useAuthStore } from '@/store/auth';
import { formatRelativeTime, formatBytes, getMediaType, cn } from '@/utils/cn';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Investigation {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
  media_assets: MediaAsset[];
  evidence_count: number;
}

interface MediaAsset {
  id: string;
  media_type: 'image' | 'video' | 'audio';
  original_filename: string;
  file_size: number;
  sha256: string;
  created_at: string;
  analysis_jobs: AnalysisJob[];
}

interface AnalysisJob {
  id: string;
  status: string;
  pipeline_version: string;
  created_at: string;
  completed_at: string | null;
  detector_results: DetectorResult[];
}

interface DetectorResult {
  id: string;
  detector_name: string;
  model_version: string;
  label: string | null;
  confidence: number | null;
  raw_output: Record<string, unknown>;
}

const statusConfig: Record<string, { label: string; variant: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'info' }> = {
  created: { label: 'Created', variant: 'info' },
  processing: { label: 'Processing', variant: 'primary' },
  completed: { label: 'Completed', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
};

const mediaIcons = {
  image: Image,
  video: Video,
  audio: Mic,
};

export function Dashboard() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'all' | 'processing' | 'completed' | 'failed'>('all');
  const [selectedInvestigation, setSelectedInvestigation] = useState<Investigation | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const { user } = useAuthStore();

  const page = parseInt(searchParams.get('page') || '1', 10);
  const statusFilter = activeTab === 'all' ? undefined : activeTab;

  const { data: investigationsData, isLoading, error, refetch } = useQuery({
    queryKey: ['investigations', page, statusFilter],
    queryFn: () => investigationsApi.list({ page, limit: 10, status: statusFilter }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => investigationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investigations'] });
      setDeleteConfirm(null);
      toast.success('Deleted', 'Investigation has been removed.');
    },
    onError: (err: Error) => {
      toast.error('Delete failed', err.message);
      setDeleteConfirm(null);
    },
  });

  const investigations = investigationsData?.data || [];
  const totalPages = investigationsData?.meta?.total_pages || 1;
  const totalCount = investigationsData?.meta?.total_count || 0;

  const stats = {
    total: totalCount,
    processing: investigations.filter(i => i.status === 'processing').length,
    completed: investigations.filter(i => i.status === 'completed').length,
    failed: investigations.filter(i => i.status === 'failed').length,
  };

  const handleDelete = (id: string) => {
    setDeleteConfirm(id);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-md font-display text-white">Dashboard</h1>
            <p className="text-body-md text-deep-400">Your investigation workspace</p>
          </div>
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            New Investigation
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonTable />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-md font-display text-white">Dashboard</h1>
          <p className="text-body-md text-deep-400">Your investigation workspace</p>
        </div>
        <Link to="/investigations/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            New Investigation
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Cases"
          value={stats.total}
          icon={FolderOpen}
          trend="+12%"
          trendLabel="vs last month"
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon={Clock}
          variant="primary"
          trend={stats.processing > 0 ? 'Active' : 'Idle'}
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle}
          variant="success"
          trend="+8 this week"
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          icon={AlertCircle}
          variant="danger"
          trend={stats.failed > 0 ? 'Needs review' : 'All clear'}
        />
      </div>

      {/* Tabs */}
      <SimpleTabs
        tabs={[
          { id: 'all', label: 'All', badge: stats.total },
          { id: 'processing', label: 'Processing', badge: stats.processing },
          { id: 'completed', label: 'Completed', badge: stats.completed },
          { id: 'failed', label: 'Failed', badge: stats.failed },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
        fullWidth
      >
        {/* Investigations Table */}
        <div className="glass-panel rounded-2xl border border-glass-border overflow-hidden">
          {investigations.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="No investigations found"
              description={activeTab === 'all' ? 'Create your first investigation to get started' : `No investigations with status "${activeTab}"`}
              action={
                <Link to="/investigations/new">
                  <Button leftIcon={<Plus className="w-4 h-4" />}>
                    Create Investigation
                  </Button>
                </Link>
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="w-8"></th>
                      <th>Investigation</th>
                      <th>Media</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Evidence</th>
                      <th>Created</th>
                      <th className="w-12"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {investigations.map((inv) => (
                      <InvestigationRow
                        key={inv.id}
                        investigation={inv}
                        onView={() => setSelectedInvestigation(inv)}
                        onDelete={() => handleDelete(inv.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-glass-border flex items-center justify-between">
                  <p className="text-body-sm text-deep-400">
                    Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, totalCount)} of {totalCount}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => {
                        const params = new URLSearchParams(searchParams);
                        params.set('page', String(page - 1));
                        window.history.pushState({}, '', `?${params.toString()}`);
                        queryClient.invalidateQueries({ queryKey: ['investigations'] });
                      }}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={page === totalPages}
                      onClick={() => {
                        const params = new URLSearchParams(searchParams);
                        params.set('page', String(page + 1));
                        window.history.pushState({}, '', `?${params.toString()}`);
                        queryClient.invalidateQueries({ queryKey: ['investigations'] });
                      }}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </SimpleTabs>

      {/* Detail Modal */}
      {selectedInvestigation && (
        <InvestigationDetailModal
          investigation={selectedInvestigation}
          onClose={() => setSelectedInvestigation(null)}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <ConfirmDialog
          isOpen
          onClose={() => setDeleteConfirm(null)}
          onConfirm={() => deleteMutation.mutate(deleteConfirm)}
          title="Delete Investigation"
          message="This will permanently delete the investigation and all associated evidence. This action cannot be undone."
          confirmText="Delete"
          variant="danger"
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'default',
  trend,
  trendLabel,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'primary' | 'success' | 'danger';
  trend?: string;
  trendLabel?: string;
}) {
  const variantColors = {
    default: 'from-electric-500 to-violet-500',
    primary: 'from-electric-500 to-electric-400',
    success: 'from-emerald-500 to-emerald-400',
    danger: 'from-coral-500 to-coral-400',
  };

  return (
    <Card variant="interactive" className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-transparent to-electric-500/5 rounded-full blur-xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-caption text-deep-400 mb-1">{title}</p>
          <p className="text-display-lg font-display text-white">{value.toLocaleString()}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span className="text-body-sm font-medium text-emerald-400">{trend}</span>
              {trendLabel && <span className="text-body-xs text-deep-500">{trendLabel}</span>}
            </div>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-gradient-to-br ${variantColors[variant]}/20`)}>
          <Icon className="w-6 h-6" style={{ color: variant === 'default' ? 'var(--tw-gradient-from)' : '' }} />
        </div>
      </div>
    </Card>
  );
}

function InvestigationRow({
  investigation,
  onView,
  onDelete,
}: {
  investigation: Investigation;
  onView: () => void;
  onDelete: () => void;
}) {
  const status = investigation.status;
  const config = statusConfig[status] || { label: status, variant: 'neutral' };
  const primaryMedia = investigation.media_assets[0];
  const latestJob = primaryMedia?.analysis_jobs[0];
  const progress = latestJob ? calculateProgress(latestJob) : 0;

  return (
    <tr className="hover:bg-deep-900/30 transition-colors">
      <td className="px-4">
        <button
          onClick={onView}
          className="p-1.5 rounded-lg text-deep-400 hover:text-white hover:bg-deep-800/50 transition-colors"
          aria-label="View details"
        >
          <Eye className="w-4 h-4" />
        </button>
      </td>
      <td className="px-4">
        <button onClick={onView} className="text-left w-full">
          <p className="font-medium text-white truncate max-w-xs">{investigation.title}</p>
          <p className="text-body-xs text-deep-500 font-mono">{investigation.id.slice(0, 8)}...</p>
        </button>
      </td>
      <td className="px-4">
        {primaryMedia && (
          <div className="flex items-center gap-2">
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', `bg-${mediaColor(primaryMedia.media_type)}/20`)}>
              <mediaIcons[primaryMedia.media_type] className="w-4 h-4" style={{ color: `var(--tw-bg-opacity)` }} />
            </div>
            <span className="text-body-sm text-deep-300 capitalize">{primaryMedia.media_type}</span>
            {investigation.media_assets.length > 1 && (
              <span className="text-body-xs text-deep-500">+{investigation.media_assets.length - 1} more</span>
            )}
          </div>
        )}
      </td>
      <td className="px-4">
        <StatusBadge status={status} />
      </td>
      <td className="px-4">
        <Progress value={progress} max={100} size="sm" showLabel variant={progress === 100 ? 'success' : 'default'} />
      </td>
      <td className="px-4">
        <span className="text-body-sm text-deep-300">{investigation.evidence_count}</span>
      </td>
      <td className="px-4 text-body-sm text-deep-500">
        {formatRelativeTime(investigation.created_at)}
      </td>
      <td className="px-4">
        <Dropdown
          trigger={
            <DropdownTrigger aria-label="More options">
              <MoreVertical className="w-4 h-4" />
            </DropdownTrigger>
          }
          items={[
            { label: 'View Details', onClick: onView, icon: <Eye className="w-4 h-4" /> },
            { label: 'Download Report', onClick: () => {}, icon: <Download className="w-4 h-4" />, dividerAfter: true },
            { label: 'Retry Analysis', onClick: () => {}, icon: <RefreshCw className="w-4 h-4" />, dividerAfter: true },
            { label: 'Delete', onClick: onDelete, icon: <Trash2 className="w-4 h-4" />, danger: true },
          ]}
          align="right"
        />
      </td>
    </tr>
  );
}

function InvestigationDetailModal({
  investigation,
  onClose,
}: {
  investigation: Investigation;
  onClose: () => void;
}) {
  const primaryMedia = investigation.media_assets[0];
  const latestJob = primaryMedia?.analysis_jobs[0];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={investigation.title}
      description={`Status: ${statusConfig[investigation.status]?.label || investigation.status}`}
      size="xl"
      showCloseButton
    >
      <div className="space-y-6">
        {/* Header Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-deep-900/30 rounded-xl">
          <InfoItem label="ID" value={investigation.id} />
          <InfoItem label="Status" value={<StatusBadge status={investigation.status} />} />
          <InfoItem label="Media Files" value={investigation.media_assets.length} />
          <InfoItem label="Evidence Items" value={investigation.evidence_count} />
        </div>

        {/* Media Assets */}
        {investigation.media_assets.length > 0 && (
          <div>
            <h3 className="text-heading-md text-white mb-4">Media Assets</h3>
            <div className="space-y-3">
              {investigation.media_assets.map((media) => (
                <MediaAssetCard key={media.id} media={media} job={media.analysis_jobs[0]} />
              ))}
            </div>
          </div>
        )}

        {/* Analysis Progress */}
        {latestJob && (
          <div>
            <h3 className="text-heading-md text-white mb-4">Analysis Progress</h3>
            <StepProgress
              steps={[
                { label: 'Validation', completed: true },
                { label: 'Hash Calculation', completed: true },
                { label: 'Metadata Extraction', completed: true },
                { label: 'Media Analysis', completed: latestJob.status === 'completed', current: latestJob.status === 'processing', error: latestJob.status === 'failed' },
                { label: 'Evidence Fusion', completed: latestJob.status === 'completed' && investigation.evidence_count > 0, current: false, error: false },
                { label: 'Report Generation', completed: latestJob.status === 'completed' && investigation.evidence_count > 0, current: false, error: false },
              ]}
              orientation="vertical"
            />
          </div>
        )}

        {/* Detector Results */}
        {latestJob?.detector_results?.length > 0 && (
          <div>
            <h3 className="text-heading-md text-white mb-4">Detector Results</h3>
            <div className="space-y-2">
              {latestJob.detector_results.map((result) => (
                <DetectorResultCard key={result.id} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-glass-border">
          <Link to={`/investigations/${investigation.id}`}>
            <Button>Open Investigation</Button>
          </Link>
          <Link to={`/investigations/${investigation.id}/report`}>
            <Button variant="outline">View Report</Button>
          </Link>
          {latestJob?.status === 'failed' && (
            <Button variant="secondary" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Retry Analysis
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-caption text-deep-400 mb-1">{label}</p>
      <p className="text-body-sm text-white font-mono">{value}</p>
    </div>
  );
}

function MediaAssetCard({ media, job }: { media: MediaAsset; job?: AnalysisJob }) {
  const Icon = mediaIcons[media.media_type];

  return (
    <div className="glass-panel-light p-4 rounded-xl flex items-center gap-4">
      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${mediaColor(media.media_type)}/20`)}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white truncate">{media.original_filename}</p>
        <div className="flex flex-wrap gap-4 mt-1 text-body-xs text-deep-400">
          <span>{formatBytes(media.file_size)}</span>
          <span className="font-mono">{media.sha256.slice(0, 16)}...</span>
          {job && <StatusBadge status={job.status} />}
        </div>
      </div>
      {job && (
        <Progress value={calculateProgress(job)} max={100} size="md" showLabel variant={job.status === 'completed' ? 'success' : 'default'} className="w-48" />
      )}
    </div>
  );
}

function DetectorResultCard({ result }: { result: DetectorResult }) {
  const hasResult = result.label !== null;
  const confidence = result.confidence !== null ? Math.round(result.confidence * 100) : null;

  return (
    <div className="glass-panel-light p-4 rounded-xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white">{result.detector_name}</span>
            <Badge variant="neutral" size="sm">v{result.model_version}</Badge>
          </div>
          <p className="text-body-sm text-deep-400">
            {hasResult ? `Result: ${result.label}${confidence !== null ? ` (${confidence}%)` : ''}` : 'No result'}
          </p>
        </div>
        {hasResult && confidence !== null && (
          <CircularProgress value={confidence} size={52} strokeWidth={3} showLabel variant={confidence > 70 ? 'success' : confidence > 40 ? 'warning' : 'danger'} />
        )}
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="py-16 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-deep-800/50 flex items-center justify-center">
        <Icon className="w-8 h-8 text-deep-500" />
      </div>
      <h3 className="text-heading-md text-white mb-2">{title}</h3>
      <p className="text-body-md text-deep-400 mb-6 max-w-md mx-auto">{description}</p>
      {action}
    </div>
  );
}

function calculateProgress(job: AnalysisJob): number {
  if (job.status === 'completed') return 100;
  if (job.status === 'failed') return 0;
  if (job.status === 'processing') {
    const detectorCount = job.detector_results?.length || 0;
    return Math.min(detectorCount * 15, 85);
  }
  return 0;
}

function mediaColor(type: string): string {
  switch (type) {
    case 'image': return 'violet';
    case 'video': return 'electric';
    case 'audio': return 'emerald';
    default: return 'deep';
  }
}

// Toast helper (would be from context in real app)
function toast(type: 'success' | 'error', title: string, message?: string) {
  console.log(`[${type.toUpperCase()}] ${title}: ${message}`);
}