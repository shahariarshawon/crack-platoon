import React from 'react';

export type SystemStatus =
  | 'Waiting'
  | 'Assigned'
  | 'Approaching'
  | 'Collected'
  | 'Completed'
  | 'Idle'
  | 'Collecting'
  | 'Returning'
  | 'Near Full'
  | 'Requested'
  | 'Loading'
  | 'In Progress'
  | 'Resolved'
  | 'Flagged'
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'URGENT'
  | 'HIGH'
  | 'NORMAL';

interface StatusBadgeProps {
  status: SystemStatus | string;
  className?: string;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  Waiting: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  PENDING: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  Assigned: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Approaching: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  Collected: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  Completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  COMPLETED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Idle: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
  Collecting: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  Returning: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'Near Full': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  Requested: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  Loading: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
  'In Progress': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  IN_PROGRESS: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Resolved: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Flagged: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300' },
  URGENT: { bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-300' },
  HIGH: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  NORMAL: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const style = STATUS_STYLES[status] || {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      {status}
    </span>
  );
};
