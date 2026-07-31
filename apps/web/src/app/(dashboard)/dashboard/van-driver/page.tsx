import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { CheckCircle2, Compass, Home, Layers, QrCode, Warehouse } from 'lucide-react';

export default async function VanDriverOverviewPage() {
  const data = await dashboardService.getVanDriverDashboard();
  const capacityPercent = Math.round((data.currentLoadKg / data.maxCapacityKg) * 100);
  const remainingTrips = data.maxTripsPerDay - data.todayCompletedTrips;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Van Driver Portal (Manual Pedal Van)"
        description="Manage daily door-to-door household collection requests and return to assigned STS."
        breadcrumb="Manual Van Driver"
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/van-driver/qr-scanner"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <QrCode className="h-4 w-4" /> Scan House QR
            </Link>
            <Link
              href="/dashboard/van-driver/route"
              className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Compass className="h-4 w-4" /> Open Route
            </Link>
          </div>
        }
      />

      {/* 6 Required Overview Cards (No Van Fuel Info!) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Pending Pickup Requests"
          value={data.pendingRequestsCount}
          supportingText="Houses awaiting collection in Ward 01"
          icon={Home}
        />

        <StatCard
          label="Current Load Weight"
          value={`${data.currentLoadKg} kg`}
          supportingText={`Max Limit: ${data.maxCapacityKg} kg`}
          icon={Layers}
        />

        <StatCard
          label="Remaining Capacity"
          value={`${data.remainingCapacityKg} kg`}
          supportingText={`${capacityPercent}% Capacity Utilized`}
          icon={Layers}
        />

        <StatCard
          label="Today's Completed Trips"
          value={`${data.todayCompletedTrips} / ${data.maxTripsPerDay}`}
          supportingText="Daily pedal van trip limit"
          icon={CheckCircle2}
        />

        <StatCard
          label="Remaining Trips Allowed"
          value={remainingTrips}
          supportingText="Maximum 2 pedal trips per day"
          icon={CheckCircle2}
        />

        <StatCard
          label="Current Van Status"
          value={data.vanStatus}
          supportingText={`Assigned STS: ${data.assignedSTS.name}`}
          icon={Warehouse}
        />
      </div>

      {/* Capacity & Route Details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ProgressCard
          label="Pedal Van Capacity Utilization"
          currentValue={data.currentLoadKg}
          maximumValue={data.maxCapacityKg}
          unit="kg"
          percentage={capacityPercent}
          statusLabel={data.vanStatus}
        />

        <SectionCard
          title="Assigned STS Information"
          description="Unloading point for collected waste"
          className="lg:col-span-2"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-xl border border-slate-200 p-4 bg-slate-50 gap-4">
            <div>
              <p className="font-bold text-slate-900">{data.assignedSTS.name}</p>
              <p className="text-xs text-slate-500">
                Distance: {data.assignedSTS.distanceKm} km from current route
              </p>
            </div>
            <Link
              href="/dashboard/van-driver/trips"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Return to STS
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
