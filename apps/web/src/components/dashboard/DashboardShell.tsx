'use client';

import React from 'react';
import { useAuth } from '@/features/auth/components/AuthProvider';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';
import { RealtimeOfflineBanner } from '@/components/realtime/RealtimeOfflineBanner';
import { Loader2 } from 'lucide-react';

interface DashboardShellProps {
  user?: any;
  notifications?: NotificationItem[];
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  user: initialUser,
  notifications = [],
  children,
}) => {
  const { user: authUser, isLoading } = useAuth();
  const activeUser = authUser || initialUser;

  if (isLoading && !activeUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-sm font-medium text-slate-300">Authenticating WasteFlow BD Session...</p>
        </div>
      </div>
    );
  }

  const currentUserForShell = activeUser || {
    id: 'guest',
    name: 'Guest User',
    role: 'HOUSE_OWNER',
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 antialiased">
      <DashboardSidebar user={currentUserForShell} />
      <div className="flex flex-1 flex-col min-w-0">
        <RealtimeOfflineBanner />
        <DashboardHeader user={currentUserForShell} notifications={notifications} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
