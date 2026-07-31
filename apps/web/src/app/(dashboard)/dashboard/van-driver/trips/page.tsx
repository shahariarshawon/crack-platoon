import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { CheckCircle2, Info } from 'lucide-react';

export default async function VanDriverTripsPage() {
  const data = await dashboardService.getVanDriverDashboard();
  const remainingTrips = data.maxTripsPerDay - data.todayCompletedTrips;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Pedal Trips Tracker"
        description="Track daily collection trips and mandatory 2-trip manual pedal van limit."
        breadcrumb="Van Driver / Trips"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Completed Trips Today"
          value={data.todayCompletedTrips}
          icon={CheckCircle2}
        />
        <StatCard
          label="Current Active Trip"
          value={`Trip #${data.todayCompletedTrips + 1}`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Remaining Trips Allowed"
          value={remainingTrips}
          icon={CheckCircle2}
        />
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
        <Info className="h-6 w-6 shrink-0 text-blue-600" />
        <div>
          <p className="font-bold text-sm">Two-Trip Manual Pedal Van Policy</p>
          <p className="text-xs text-blue-800">
            To prevent driver fatigue on non-motorized pedal-powered vans, municipal regulations enforce a strict limit of 2 full collection trips to the Secondary Transfer Station (STS) per day.
          </p>
        </div>
      </div>

      <SectionCard title="Trip Summary Logs" description="Today's manual van unloading logs at STS">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">TRIP #1 - Gulshan STS #01</span>
                <StatusBadge status="Completed" />
              </div>
              <p className="text-xs text-slate-500 mt-1">Unloaded: 380 kg • Time: 08:50 AM</p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">
              Verified Match
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
