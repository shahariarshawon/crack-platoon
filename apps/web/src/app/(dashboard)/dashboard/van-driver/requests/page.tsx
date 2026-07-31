import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function VanDriverRequestsPage() {
  const data = await dashboardService.getVanDriverDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pending Pickup Requests"
        description="Assigned house collection requests in your designated ward sector."
        breadcrumb="Van Driver / Requests"
      />

      <SectionCard title="Active Ward Requests List" description="Ordered by waiting time and priority">
        <DataTable
          columns={[
            { header: 'Request ID', accessorKey: 'id' },
            { header: 'House ID', accessorKey: 'houseId' },
            { header: 'Address', accessorKey: 'address' },
            { header: 'Waste Type', accessorKey: 'wasteType' },
            { header: 'Waiting Time', cell: (row: any) => `${row.waitingMinutes} mins` },
            { header: 'Distance', cell: (row: any) => `${row.distanceKm} km` },
            { header: 'Priority', cell: (row: any) => <StatusBadge status={row.priority} /> },
          ]}
          data={data.pendingRequests}
          keyExtractor={(row: any) => row.id}
        />
      </SectionCard>
    </div>
  );
}
