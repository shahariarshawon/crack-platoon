import React from 'react';
import type { UserRole } from '@/types/auth';

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

const ROLE_LABELS: Record<UserRole, { label: string; bg: string; text: string }> = {
  HOUSE_OWNER: { label: 'House Owner', bg: 'bg-emerald-100', text: 'text-emerald-800' },
  VAN_DRIVER: { label: 'Van Driver (Pedal)', bg: 'bg-amber-100', text: 'text-amber-800' },
  STS_MANAGER: { label: 'STS Manager', bg: 'bg-purple-100', text: 'text-purple-800' },
  LANDFILL_MANAGER: { label: 'Landfill Manager', bg: 'bg-indigo-100', text: 'text-indigo-800' },
  AREA_HEAD: { label: 'Area Head', bg: 'bg-blue-100', text: 'text-blue-800' },
  MAYOR: { label: 'Mayor / Admin', bg: 'bg-rose-100', text: 'text-rose-800' },
  TRUCK_DRIVER: { label: 'Truck Driver (Motorized)', bg: 'bg-cyan-100', text: 'text-cyan-800' },
};

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className = '' }) => {
  const config = ROLE_LABELS[role] || { label: role, bg: 'bg-slate-100', text: 'text-slate-800' };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.bg} ${config.text} ${className}`}
    >
      {config.label}
    </span>
  );
};
