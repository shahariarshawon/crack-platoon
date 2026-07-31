import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { Warehouse } from 'lucide-react';

export default async function STSCapacityPage() {
  const data = await dashboardService.getSTSManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="STS Capacity Metrics"
        description="Detailed storage level monitoring and threshold notifications."
        breadcrumb="STS Manager / Capacity"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Current Waste" value={`${data.currentWasteTons} Tons`} icon={Warehouse} />
        <StatCard label="Max Capacity" value={`${data.maxCapacityTons} Tons`} icon={Warehouse} />
        <StatCard label="Available Space" value={`${data.availableCapacityTons} Tons`} icon={Warehouse} />
      </div>

      <ProgressCard
        label="Secondary Transfer Station Fullness Level"
        currentValue={data.currentWasteTons}
        maximumValue={data.maxCapacityTons}
        unit="Tons"
        percentage={data.fullnessPercentage}
        warningThreshold={80}
        statusLabel={`${data.fullnessPercentage}% Full`}
      />
    </div>
  );
}
