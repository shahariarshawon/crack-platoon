'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';

interface StatusBadgeProps {
  enumType:
    | 'UserRole'
    | 'WasteType'
    | 'PickupStatus'
    | 'VanStatus'
    | 'VanTripStatus'
    | 'TruckRequestStatus'
    | 'TruckStatus'
    | 'TruckTripStatus'
    | 'SeparationStatus'
    | 'ComplaintStatus';
  value: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ enumType, value, className = '' }) => {
  const { translateEnum } = useLanguage();
  const label = translateEnum(enumType, value);

  // Status color styles mapping
  const getStyles = () => {
    switch (value) {
      case 'COLLECTED':
      case 'COMPLETED':
      case 'RESOLVED':
      case 'EXCELLENT':
      case 'PROPERLY_SEPARATED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'IN_PROGRESS':
      case 'COLLECTING':
      case 'TRANSITING':
      case 'TRANSITING_TO_STS':
      case 'RETURNING_TO_LANDFILL':
      case 'DISPATCHED':
      case 'IN_TRANSIT':
      case 'UNDER_REVIEW':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PENDING':
      case 'SUBMITTED':
      case 'ACCEPTED':
      case 'ASSIGNED':
      case 'FULL':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'CANCELLED':
      case 'OFF_DUTY':
      case 'UNSEPARATED':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'ORGANIC':
        return 'bg-emerald-50 text-emerald-700 border-emerald-300';
      case 'RECYCLABLE':
        return 'bg-teal-50 text-teal-700 border-teal-300';
      case 'NON_RECYCLABLE':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'MAYOR':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStyles()} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{label}</span>
    </span>
  );
};
