import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function AreaHeadVanPerformancePage() {
  const data = await dashboardService.getAreaHeadDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Pedal Van Performance"
        description="Detailed collection metrics for non-motorized pedal-powered vans operating in Ward 01."
        breadcrumb="Area Head / Van Performance"
      />

      <SectionCard title="Pedal Van Fleet Operational Table" description="Strictly no fuel metrics for pedal vans">
        <DataTable
          columns={[
            { header: 'Van ID', accessorKey: 'vanId' },
            { header: 'Driver', accessorKey: 'driverName' },
            { header: 'Completed Pickups', accessorKey: 'completedPickups' },
            { header: 'Daily Trips', cell: (row) => `${row.dailyTrips} / 2` },
            { header: 'Current Load', cell: (row) => `${row.currentLoadKg} kg` },
            { header: 'Utilization', cell: (row) => `${row.loadUtilizationPercent}%` },
            { header: 'Total Distance', cell: (row) => `${row.totalDistanceKm} km` },
            { header: 'Avg Time/Stop', cell: (row) => `${row.avgCollectionMinutes} mins` },
            { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={data.vanPerformance}
          keyExtractor={(row) => row.vanId}
        />
      </SectionCard>
    </div>
  );
}
