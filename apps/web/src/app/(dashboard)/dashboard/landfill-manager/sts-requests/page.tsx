import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function LandfillSTSRequestsPage() {
  const data = await dashboardService.getLandfillManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="STS Haulage Requests"
        description="Incoming waste transport requests from municipal Secondary Transfer Stations."
        breadcrumb="Landfill Manager / STS Requests"
      />

      <SectionCard title="Active STS Transport Requests" description="Order by priority and waiting duration">
        <DataTable
          columns={[
            { header: 'Request ID', accessorKey: 'id' },
            { header: 'STS Name', accessorKey: 'stsName' },
            { header: 'Fullness', cell: (row: any) => `${row.fullnessPercentage}%` },
            { header: 'Requested Amount', cell: (row: any) => `${row.requestedAmountTons} Tons` },
            { header: 'Waiting Time', cell: (row: any) => `${row.waitingTimeHours} hrs` },
            { header: 'Priority', cell: (row: any) => <StatusBadge status={row.priority} /> },
          ]}
          data={data.stsRequests}
          keyExtractor={(row: any) => row.id}
        />
      </SectionCard>
    </div>
  );
}
