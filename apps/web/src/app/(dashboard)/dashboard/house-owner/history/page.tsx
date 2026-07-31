import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function HouseOwnerHistoryPage() {
  const data = await dashboardService.getHouseOwnerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pickup History"
        description="Complete historical archive of past waste collections for your residence."
        breadcrumb="House Owner / History"
      />

      <SectionCard title="Archived Collection Logs" description="Showing past verified pickups">
        <DataTable
          columns={[
            { header: 'Pickup ID', accessorKey: 'id' },
            { header: 'Date', accessorKey: 'date' },
            { header: 'Category', accessorKey: 'wasteType' },
            { header: 'Weight (kg)', accessorKey: 'kgCollected' },
            { header: 'Points', cell: (row: any) => `+${row.pointsEarned} Pts` },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
          ]}
          data={data.recentHistory}
          keyExtractor={(row: any) => row.id}
        />
      </SectionCard>
    </div>
  );
}
