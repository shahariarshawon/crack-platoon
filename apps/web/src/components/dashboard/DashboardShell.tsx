import React from 'react';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import type { CurrentUser } from '@/types/auth';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';
import { RealtimeOfflineBanner } from '@/components/realtime/RealtimeOfflineBanner';

interface DashboardShellProps {
  user: CurrentUser;
  notifications: NotificationItem[];
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  user,
  notifications,
  children,
}) => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 antialiased">
      <DashboardSidebar user={user} />
      <div className="flex flex-1 flex-col min-w-0">
        <RealtimeOfflineBanner />
        <DashboardHeader user={user} notifications={notifications} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
