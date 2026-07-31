import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { AlertTriangle, Layers } from 'lucide-react';

export default async function VanDriverLoadPage() {
  const data = await dashboardService.getVanDriverDashboard();
  const capacityPercent = Math.round((data.currentLoadKg / data.maxCapacityKg) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Current Van Weight & Capacity"
        description="Monitor physical load limits for manual Bangladeshi pedal van."
        breadcrumb="Van Driver / Current Load"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Current Weight" value={`${data.currentLoadKg} kg`} icon={Layers} />
        <StatCard label="Max Van Limit" value={`${data.maxCapacityKg} kg`} icon={Layers} />
        <StatCard label="Remaining Capacity" value={`${data.remainingCapacityKg} kg`} icon={Layers} />
      </div>

      <ProgressCard
        label="Pedal Van Weight Utilization"
        currentValue={data.currentLoadKg}
        maximumValue={data.maxCapacityKg}
        unit="kg"
        percentage={capacityPercent}
        statusLabel={capacityPercent >= 80 ? 'Near Full' : 'Optimal Load'}
      />

      {capacityPercent >= 80 && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <AlertTriangle className="h-6 w-6 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold text-sm">Overload Warning!</p>
            <p className="text-xs">
              Pedal van has reached {capacityPercent}% of maximum weight capacity. Please complete your current stop and return to Gulshan STS #01 for unloading.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
