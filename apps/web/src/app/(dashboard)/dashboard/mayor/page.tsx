import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import {
  AlertCircle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Home,
  MapPin,
  Truck,
  Warehouse,
} from 'lucide-react';

export default async function MayorOverviewPage() {
  const data = await dashboardService.getMayorDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mayor Executive Command Portal"
        description="City-wide real-time operations overview for Dhaka North City Corporation (DNCC)."
        breadcrumb="City Executive"
        action={
          <Link
            href="/dashboard/mayor/live-map"
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <MapPin className="h-4 w-4" /> Open City Live Map
          </Link>
        }
      />

      {/* 10 Required Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Registered Houses" value={data.totalHouses} icon={Home} />
        <StatCard label="Active Pickup Requests" value={data.activePickupRequests} icon={Clock} />
        <StatCard label="Total Manual Vans" value={data.totalManualVans} icon={Flame} supportingText="Pedal-Powered" />
        <StatCard label="Near-Full STSs" value={data.nearFullSTSs} icon={Warehouse} trend="⚠️ Alert" />
        <StatCard label="Active Truck Trips" value={data.activeTruckTrips} icon={Truck} supportingText="Motorized" />
        <StatCard label="Waste Collected Today" value={`${data.wasteCollectedTodayTons} T`} icon={CheckCircle2} />
        <StatCard label="Landfill Waste Received" value={`${data.landfillWasteReceivedTons} T`} icon={CheckCircle2} />
        <StatCard label="Pending Complaints" value={data.pendingComplaints} icon={AlertCircle} />
        <StatCard label="Waste Difference Alerts" value={data.wasteDifferenceAlerts} icon={AlertCircle} trend="Flagged" />
        <StatCard label="Reward Participation" value={`${data.rewardParticipationRatePercent}%`} icon={Award} />
      </div>

      {/* City Operational Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="City Operations Map Placeholder"
          description="Interactive map placeholder for STS, Landfill, Pedal Vans, and Trucks"
          className="lg:col-span-2"
        >
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 p-8 text-center min-h-[220px]">
            <MapPin className="h-10 w-10 text-emerald-600 mb-2" />
            <p className="font-bold text-slate-900 text-sm">DNCC Municipal Live GIS Map Component</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Visual markers configured for 4 STSs, 1 Central Landfill, 85 Pedal Vans, and 18 Motorized Dump Trucks.
            </p>
            <Link
              href="/dashboard/mayor/live-map"
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Explore Fullscreen GIS Map
            </Link>
          </div>
        </SectionCard>

        <SectionCard title="System Account Distribution" description="Active users across roles">
          <div className="space-y-2">
            {data.userAccountsSummary.map((acc: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-50 text-xs">
                <span className="font-bold text-slate-700">{acc.role}</span>
                <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  {acc.activeCount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
