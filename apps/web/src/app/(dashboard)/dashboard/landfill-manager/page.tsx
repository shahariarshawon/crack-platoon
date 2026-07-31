import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { AlertCircle, CheckCircle2, Compass, Shield, Truck, Warehouse } from 'lucide-react';

export default async function LandfillManagerOverviewPage() {
  const data = await dashboardService.getLandfillManagerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Landfill Central Management"
        description="Oversee heavy motorized truck fleet, STS haulage requests, driving hour limits, and landfill receiving."
        breadcrumb="Aminbazar Landfill"
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/landfill-manager/recommendations"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Shield className="h-4 w-4" /> View Smart Recommendations
            </Link>
            <Link
              href="/dashboard/landfill-manager/dispatch"
              className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Compass className="h-4 w-4" /> Manual Dispatch
            </Link>
          </div>
        }
      />

      {/* 6 Required Overview Cards (Trucks HAVE fuel info) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Pending STS Requests"
          value={data.pendingSTSRequestsCount}
          supportingText="Haulage requests from municipal STSs"
          icon={Warehouse}
        />

        <StatCard
          label="Available Motorized Trucks"
          value={data.availableTrucksCount}
          supportingText="Ready at Landfill Depot"
          icon={Truck}
        />

        <StatCard
          label="Active Truck Trips"
          value={data.activeTruckTripsCount}
          supportingText="Currently en-route or loading"
          icon={Truck}
        />

        <StatCard
          label="Waste Received Today"
          value={`${data.todayReceivedTons} Tons`}
          supportingText="Aminbazar weigh-bridge logs"
          icon={CheckCircle2}
        />

        <StatCard
          label="Trucks Near Driving Limit"
          value={data.trucksNearDrivingLimitCount}
          supportingText="Approaching 8-hour safety limit"
          icon={AlertCircle}
          trend="8-Hr Safety Rule"
        />

        <StatCard
          label="Waste Difference Alerts"
          value={data.discrepancyAlertsCount}
          supportingText="Discrepancies between STS & Landfill"
          icon={AlertCircle}
        />
      </div>

      {/* Smart Dispatch Recommendation Card */}
      <SectionCard
        title="Smart Truck Dispatch Recommendation Engine"
        description="Automated multi-factor recommendation score based on capacity, distance, driving hours, and fuel efficiency"
      >
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-indigo-950 text-lg">
                  Recommended Fleet: {data.recommendedTruck.truckId}
                </span>
                <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold text-white">
                  Score: {data.recommendedTruck.recommendationScore}/100
                </span>
              </div>
              <p className="mt-1 text-xs text-indigo-900 leading-relaxed max-w-2xl">
                {data.recommendedTruck.reason}
              </p>
            </div>
            <Link
              href="/dashboard/landfill-manager/dispatch"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition shrink-0"
            >
              Review & Dispatch Manually
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 pt-3 border-t border-indigo-200/60 text-xs">
            <div>
              <span className="text-indigo-700 font-semibold">Capacity Score:</span>
              <p className="font-bold text-slate-900">{data.recommendedTruck.capacityScore}%</p>
            </div>
            <div>
              <span className="text-indigo-700 font-semibold">Distance Score:</span>
              <p className="font-bold text-slate-900">{data.recommendedTruck.distanceScore}%</p>
            </div>
            <div>
              <span className="text-indigo-700 font-semibold">Driving Hour Score:</span>
              <p className="font-bold text-slate-900">{data.recommendedTruck.drivingHourScore}%</p>
            </div>
            <div>
              <span className="text-indigo-700 font-semibold">Fuel Efficiency Score:</span>
              <p className="font-bold text-slate-900">{data.recommendedTruck.fuelEfficiencyScore}%</p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
