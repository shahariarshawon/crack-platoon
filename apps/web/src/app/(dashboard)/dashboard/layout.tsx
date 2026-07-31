import React from 'react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { getCurrentUser } from '@/lib/auth/current-user';

export const dynamic = 'force-dynamic';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = getCurrentUser();
  const notifications: any[] = [];

  return (
    <DashboardShell user={user} notifications={notifications}>
      {children}
    </DashboardShell>
  );
}
