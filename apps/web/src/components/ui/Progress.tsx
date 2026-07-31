'use client';

import React from 'react';

interface ProgressProps {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  subLabel?: string;
  statusWarning?: boolean;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  label,
  subLabel,
  statusWarning = true,
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const getBarColor = () => {
    if (!statusWarning) return 'bg-emerald-600';
    if (percentage >= 85) return 'bg-rose-600';
    if (percentage >= 70) return 'bg-amber-500';
    return 'bg-emerald-600';
  };

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(label || subLabel) && (
        <div className="flex items-center justify-between text-xs font-semibold">
          {label && <span className="text-slate-700">{label}</span>}
          {subLabel && <span className="text-slate-500 font-mono">{subLabel}</span>}
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 border border-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-300 ${getBarColor()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
