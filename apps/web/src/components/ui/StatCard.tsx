'use client';

import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  context?: string;
  status?: 'normal' | 'warning' | 'critical' | 'success';
  trend?: string;
  action?: React.ReactNode;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  context,
  status = 'normal',
  trend,
  action,
  className = '',
}) => {
  const statusStyles = {
    normal: 'border-slate-200 bg-white text-slate-900',
    success: 'border-emerald-200 bg-emerald-50/40 text-emerald-900',
    warning: 'border-amber-200 bg-amber-50/40 text-amber-900',
    critical: 'border-rose-200 bg-rose-50/40 text-rose-900',
  };

  const iconBg = {
    normal: 'bg-emerald-50 text-emerald-700',
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    critical: 'bg-rose-100 text-rose-800',
  };

  return (
    <Card className={`${statusStyles[status]} ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
          {context && <p className="mt-1 text-xs text-slate-600 font-medium">{context}</p>}
          {trend && (
            <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              {trend}
            </span>
          )}
        </div>
        {icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold shadow-2xs ${iconBg[status]}`}>
            {icon}
          </div>
        )}
      </div>
      {action && <div className="mt-4 border-t border-slate-100/60 pt-3">{action}</div>}
    </Card>
  );
};
