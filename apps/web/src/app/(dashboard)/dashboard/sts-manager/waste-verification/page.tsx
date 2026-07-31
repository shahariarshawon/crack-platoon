import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function STSWasteVerificationPage() {
  const data = await dashboardService.getSTSManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Waste Verification Logs"
        description="Compare driver reported weights with actual scale measurements at STS."
        breadcrumb="STS Manager / Verification"
      />

      <SectionCard title="Verification & Discrepancy Logs" description="Flagged differences between door claims and scale weigh-in">
        <DataTable
          columns={[
            { header: 'Verification ID', accessorKey: 'id' },
            { header: 'Van ID', accessorKey: 'vanId' },
            { header: 'Driver', accessorKey: 'driverName' },
            { header: 'Reported', cell: (row: any) => `${row.reportedKg} kg` },
            { header: 'Actual Scale', cell: (row: any) => `${row.actualKg} kg` },
            {
              header: 'Difference',
              cell: (row: any) => (
                <span className={`font-bold ${row.differenceKg !== 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {row.differenceKg > 0 ? `+${row.differenceKg}` : row.differenceKg} kg
                </span>
              ),
            },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.verificationStatus} /> },
          ]}
          data={data.recentWasteVerifications}
          keyExtractor={(row: any) => row.id}
        />
      </SectionCard>
    </div>
  );
}
