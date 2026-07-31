import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { AlertCircle, CheckCircle2, Home, Truck, Warehouse } from 'lucide-react';

export default async function STSManagerOverviewPage() {
  const data = await dashboardService.getSTSManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="STS Manager Portal (Gulshan STS #01)"
        description="Monitor Secondary Transfer Station waste accumulation, verify van weights, and request heavy trucks."
        breadcrumb="STS Management"
        action={
          <Link
            href="/dashboard/sts-manager/truck-requests"
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-purple-700"
          >
            <Truck className="h-4 w-4" /> Create Truck Request
          </Link>
        }
      />

      {/* 6 Required Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Current Stored Waste"
          value={`${data.currentWasteTons} Tons`}
          supportingText={`Max capacity: ${data.maxCapacityTons} Tons`}
          icon={Warehouse}
        />

        <StatCard
          label="Maximum STS Capacity"
          value={`${data.maxCapacityTons} Tons`}
          supportingText="Station storage limit"
          icon={Warehouse}
        />

        <StatCard
          label="Fullness Percentage"
          value={`${data.fullnessPercentage}%`}
          supportingText="Threshold warning at 80%"
          icon={Warehouse}
          trend={data.fullnessPercentage >= 80 ? 'Near Full ⚠️' : 'Normal'}
        />

        <StatCard
          label="Available Capacity"
          value={`${data.availableCapacityTons} Tons`}
          supportingText="Remaining storage space"
          icon={Warehouse}
        />

        <StatCard
          label="Incoming Manual Vans"
          value={data.incomingVansCount}
          supportingText="Vans returning from Ward 01"
          icon={Home}
        />

        <StatCard
          label="Pending Truck Request"
          value={data.pendingTruckRequestsCount}
          supportingText="Awaiting Landfill dispatch"
          icon={Truck}
        />
      </div>

      {/* Capacity & Verification Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ProgressCard
          label="STS Capacity Utilization"
          currentValue={data.currentWasteTons}
          maximumValue={data.maxCapacityTons}
          unit="Tons"
          percentage={data.fullnessPercentage}
          statusLabel={data.fullnessPercentage >= 80 ? 'Near Full' : 'Optimal'}
        />

        <SectionCard
          title="Incoming Manual Vans Table"
          description="En-route vans returning to STS"
          className="lg:col-span-2"
        >
          <div className="space-y-3">
            {data.incomingVans.map((van: any) => (
              <div
                key={van.vanId}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{van.vanId}</span>
                    <span className="text-xs text-slate-500 font-medium">({van.driverName})</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Reported Load: {van.reportedLoadKg} kg • {van.completedPickups} Houses Collected
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge status={van.status} />
                  <p className="text-[11px] font-semibold text-slate-500 mt-1">ETA: ~{van.etaMinutes} mins</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
