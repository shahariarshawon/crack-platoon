'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import type { CurrentUser } from '@/types/auth';
import { MobileNavigation } from './MobileNavigation';
import { NotificationMenu } from './NotificationMenu';
import { UserProfileMenu } from './UserProfileMenu';
import { ConnectionStatusBadge } from '@/components/realtime/ConnectionStatusBadge';

interface DashboardHeaderProps {
  user: CurrentUser;
  notifications: NotificationItem[];
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user, notifications }) => {
  const pathname = usePathname();

  const getPageTitle = (path: string) => {
    const segments = path.split('/').filter(Boolean);
    if (segments.length <= 1) return 'Dashboard';
    const lastSegment = segments[segments.length - 1];
    return lastSegment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <MobileNavigation user={user} />
        <div>
          <h2 className="text-base font-bold text-slate-900 leading-tight">
            {getPageTitle(pathname)}
          </h2>
          <p className="hidden text-[11px] text-slate-500 sm:block">
            Smart Waste Management System • Bangladesh
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ConnectionStatusBadge />
        <NotificationMenu notifications={notifications} />
        <div className="h-6 w-px bg-slate-200" />
        <UserProfileMenu user={user} />
      </div>
    </header>
  );
};
