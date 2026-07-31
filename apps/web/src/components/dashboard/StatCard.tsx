import React from 'react';
import type { ComponentType } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  supportingText?: string;
  icon?: ComponentType<{ className?: string }>;
  trend?: string;
  status?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  supportingText,
  icon: Icon,
  trend,
  className = '',
}) => {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-extrabold text-slate-900">{value}</span>
        {trend && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
            {trend}
          </span>
        )}
      </div>

      {supportingText && <p className="mt-1 text-xs text-slate-500">{supportingText}</p>}
    </div>
  );
};
