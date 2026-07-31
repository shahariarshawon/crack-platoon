'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import type { CurrentUser } from '@/types/auth';
import { MobileNavigation } from './MobileNavigation';
import { NotificationMenu } from './NotificationMenu';
import { UserProfileMenu } from './UserProfileMenu';
import { ConnectionStatusBadge } from '@/components/realtime/ConnectionStatusBadge';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';

interface DashboardHeaderProps {
  user: CurrentUser;
  notifications: NotificationItem[];
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user, notifications }) => {
  const pathname = usePathname();
  const { t } = useLanguage();

  const getPageTitle = (path: string) => {
    const segments = path.split('/').filter(Boolean);
    if (segments.length <= 1) return t('dashboard.headerTitle', 'Dashboard');
    const lastSegment = segments[segments.length - 1];
    return lastSegment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 shadow-2xs">
      <div className="flex items-center gap-3">
        <MobileNavigation user={user} />
        <div>
          <h2 className="text-base font-bold text-slate-900 leading-tight">
            {getPageTitle(pathname)}
          </h2>
          <p className="hidden text-[11px] text-slate-500 sm:block font-medium">
            {t('dashboard.systemTagline', 'Smart Waste Management System • Bangladesh')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <ConnectionStatusBadge />
        <LanguageSwitcher variant="compact" />
        <NotificationMenu notifications={notifications} />
        <div className="hidden sm:block h-6 w-px bg-slate-200" />
        <UserProfileMenu user={user} />
      </div>
    </header>
  );
};
