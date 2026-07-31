import React from 'react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { getCurrentUser } from '@/lib/auth/current-user';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Fetch mock current user (TODO: replace with Express auth session check)
  const user = getCurrentUser();
  const notifications = await dashboardService.getNotifications();

  return (
    <DashboardShell user={user} notifications={notifications}>
      {children}
    </DashboardShell>
  );
}
