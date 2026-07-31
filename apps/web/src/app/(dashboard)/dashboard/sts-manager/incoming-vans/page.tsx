import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function STSIncomingVansPage() {
  const data = await dashboardService.getSTSManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incoming Manual Vans"
        description="Monitor returning pedal vans and estimated arrival times."
        breadcrumb="STS Manager / Incoming Vans"
      />

      <SectionCard title="En-Route Van Stream" description="Live status of ward pedal vans">
        <DataTable
          columns={[
            { header: 'Van ID', accessorKey: 'vanId' },
            { header: 'Driver Name', accessorKey: 'driverName' },
            { header: 'Reported Load', cell: (row: any) => `${row.reportedLoadKg} kg` },
            { header: 'Completed Pickups', accessorKey: 'completedPickups' },
            { header: 'ETA', cell: (row: any) => `~${row.etaMinutes} mins` },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
          ]}
          data={data.incomingVans}
          keyExtractor={(row: any) => row.vanId}
        />
      </SectionCard>
    </div>
  );
}
