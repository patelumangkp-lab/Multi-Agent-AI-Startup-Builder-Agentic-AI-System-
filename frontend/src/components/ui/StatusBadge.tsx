'use client';

type Status = 'pending' | 'idle' | 'thinking' | 'running' | 'completed' | 'error' | 'awaiting_approval';

interface StatusBadgeProps {
  status: Status;
  label?: string;
  size?: 'sm' | 'md';
}

const statusConfig: Record<Status, { color: string; bg: string; label: string }> = {
  pending: { color: 'text-slate-400', bg: 'bg-slate-400/10', label: 'Pending' },
  idle: { color: 'text-slate-400', bg: 'bg-slate-400/10', label: 'Idle' },
  thinking: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Thinking' },
  running: { color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Running' },
  completed: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Completed' },
  error: { color: 'text-red-400', bg: 'bg-red-400/10', label: 'Error' },
  awaiting_approval: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Waiting' },
};

export default function StatusBadge({ status, label, size = 'md' }: StatusBadgeProps) {
  const cfg = statusConfig[status] || statusConfig.idle;
  const s = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${cfg.bg} ${cfg.color} ${s}`}>
      <span className={`status-dot ${status}`} />
      {label || cfg.label}
    </span>
  );
}
