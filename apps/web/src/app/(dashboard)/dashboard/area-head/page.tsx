import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { AlertCircle, Award, Clock, Flame, Home, Warehouse } from 'lucide-react';

export default async function AreaHeadOverviewPage() {
  const data = await dashboardService.getAreaHeadDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward Supervisor Portal (Ward 01 - Gulshan)"
        description="Monitor collection performance, manual pedal van metrics, citizen reward participation, and local complaints."
        breadcrumb="Area Supervision"
      />

      {/* 6 Required Overview Cards (No Van Fuel Info!) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Registered Houses"
          value={data.registeredHouses}
          supportingText="Active ward residential holdings"
          icon={Home}
        />

        <StatCard
          label="Pending Pickups"
          value={data.pendingPickups}
          supportingText="Awaiting pedal van collection"
          icon={Clock}
        />

        <StatCard
          label="Active Manual Vans"
          value={data.activeManualVans}
          supportingText="Pedal-powered vans on duty"
          icon={Flame}
        />

        <StatCard
          label="Delayed Pickups"
          value={data.delayedPickups}
          supportingText="Exceeding 60-minute wait target"
          icon={AlertCircle}
          trend={data.delayedPickups > 0 ? 'Requires Action' : 'Normal'}
        />

        <StatCard
          label="Area STS Fullness"
          value={`${data.stsFullnessPercentage}%`}
          supportingText="Gulshan STS #01 level"
          icon={Warehouse}
        />

        <StatCard
          label="Open Complaints"
          value={data.openComplaints}
          supportingText="Citizen service tickets"
          icon={AlertCircle}
        />
      </div>

      {/* Van Performance Table (No Van Fuel Info!) */}
      <SectionCard title="Manual Van Performance Summary" description="Ward pedal van operational efficiency">
        <div className="space-y-3">
          {data.vanPerformance.map((van: any) => (
            <div
              key={van.vanId}
              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 p-4 bg-white"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{van.vanId}</span>
                  <span className="text-xs text-slate-500 font-medium">({van.driverName})</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Completed Pickups: {van.completedPickups} • Trips Today: {van.dailyTrips}/2 • Load: {van.currentLoadKg} kg ({van.loadUtilizationPercent}%)
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-600">
                  {van.totalDistanceKm} km traveled
                </span>
                <StatusBadge status={van.status} />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
