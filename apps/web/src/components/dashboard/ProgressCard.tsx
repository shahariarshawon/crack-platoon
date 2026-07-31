import React from 'react';

interface ProgressCardProps {
  label: string;
  currentValue: number;
  maximumValue: number;
  unit?: string;
  percentage: number;
  warningThreshold?: number;
  statusLabel?: string;
  className?: string;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  label,
  currentValue,
  maximumValue,
  unit = 'kg',
  percentage,
  warningThreshold = 80,
  statusLabel,
  className = '',
}) => {
  const isWarning = percentage >= warningThreshold;

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
        {statusLabel && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              isWarning ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {statusLabel}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-xl font-bold text-slate-900">
          {currentValue} <span className="text-xs font-normal text-slate-500">/ {maximumValue} {unit}</span>
        </div>
        <span className={`text-sm font-extrabold ${isWarning ? 'text-rose-600' : 'text-emerald-600'}`}>
          {percentage}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full transition-all duration-300 ${
            isWarning ? 'bg-rose-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>

      {isWarning && (
        <p className="mt-2 text-xs font-semibold text-rose-600">
          ⚠️ Threshold limit warning exceeded ({warningThreshold}%)
        </p>
      )}
    </div>
  );
};
