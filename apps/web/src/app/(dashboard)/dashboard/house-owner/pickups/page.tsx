import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function HouseOwnerPickupsPage() {
  const data = await dashboardService.getHouseOwnerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Pickups"
        description="View scheduled and active household waste pickup requests."
        breadcrumb="House Owner / Pickups"
      />

      <SectionCard title="Active & Scheduled Requests" description="Real-time collection status for your house">
        <DataTable
          columns={[
            { header: 'Request ID', accessorKey: 'id' },
            { header: 'Date', accessorKey: 'date' },
            { header: 'Waste Type', accessorKey: 'wasteType' },
            { header: 'Est. Weight', cell: (row: any) => `${row.kgCollected} kg` },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
          ]}
          data={data.recentHistory}
          keyExtractor={(row: any) => row.id}
        />
      </SectionCard>
    </div>
  );
}
