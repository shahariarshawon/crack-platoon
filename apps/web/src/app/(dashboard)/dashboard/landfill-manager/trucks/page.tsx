import React from 'react';
import { DataTable } from '@/components/dashboard/DataTable';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function LandfillTrucksPage() {
  const data = await dashboardService.getLandfillManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Motorized Truck Fleet Status"
        description="Monitor heavy motorized dump trucks, fuel usage, and 8-hour daily driving safety limits."
        breadcrumb="Landfill Manager / Truck List"
      />

      <SectionCard title="Heavy Truck Fleet Register" description="Real-time location, fuel, and driving hours">
        <DataTable
          columns={[
            { header: 'Truck ID', accessorKey: 'truckId' },
            { header: 'Capacity', cell: (row: any) => `${row.capacityTons} Tons` },
            { header: 'Current Load', cell: (row: any) => `${row.currentLoadTons} Tons` },
            { header: 'Location', accessorKey: 'currentLocation' },
            { header: 'Driving Hrs Used', cell: (row: any) => `${row.drivingHoursUsed} / 8.0 hrs` },
            { header: 'Fuel Consumption', cell: (row: any) => `${row.estimatedFuelLiters} L` },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
          ]}
          data={data.truckFleet}
          keyExtractor={(row: any) => row.truckId}
        />
      </SectionCard>
    </div>
  );
}
