import React from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { AlertCircle, Award, Calendar, CheckCircle, Clock, Plus, Scan } from 'lucide-react';

export default async function HouseOwnerOverviewPage() {
  const data = await dashboardService.getHouseOwnerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="House Owner Overview"
        description="Track waste collection status, reward points, and submit pickup requests."
        breadcrumb="Citizen Portal"
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/house-owner/pickups"
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" /> Request Pickup
            </Link>
            <Link
              href="/dashboard/house-owner/waste-scanner"
              className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Scan className="h-4 w-4" /> Scan Waste
            </Link>
          </div>
        }
      />

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current Request Status"
          value={data.currentPickupStatus.status}
          supportingText={`Van: ${data.currentPickupStatus.driverName || 'Unassigned'}`}
          icon={Clock}
        />

        <StatCard
          label="Total Reward Points"
          value={data.rewards.totalPoints}
          supportingText={`${data.rewards.pointsRemaining} pts to next reward tier`}
          icon={Award}
          trend={`+${data.rewards.streakDays} Day Streak 🔥`}
        />

        <StatCard
          label="Latest Pickup"
          value={data.latestPickup.wasteType}
          supportingText={`Date: ${data.latestPickup.date}`}
          icon={CheckCircle}
        />

        <StatCard
          label="Active Complaints"
          value={data.complaintsSummary.inProgress}
          supportingText={`${data.complaintsSummary.resolved} resolved history`}
          icon={AlertCircle}
        />
      </div>

      {/* Progress & Quick Actions Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active Pickup Timeline */}
        <SectionCard
          title="Active Collection Timeline"
          description={`Request #${data.currentPickupStatus.id} • ${data.currentPickupStatus.houseNo}`}
          className="lg:col-span-2"
        >
          <div className="space-y-4 py-2">
            {data.timeline.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center gap-4">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    item.completed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${item.completed ? 'text-slate-900' : 'text-slate-400'}`}>
                    {item.step}
                  </p>
                  <p className="text-xs text-slate-500">{item.time}</p>
                </div>
                {item.completed && <StatusBadge status="Completed" />}
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Reward Goal Progress */}
        <div className="space-y-6">
          <ProgressCard
            label="Reward Milestone Progress"
            currentValue={data.rewards.totalPoints}
            maximumValue={data.rewards.nextTargetPoints}
            unit="pts"
            percentage={Math.round((data.rewards.totalPoints / data.rewards.nextTargetPoints) * 100)}
            statusLabel={`${data.rewards.streakDays} Day Streak`}
          />

          <SectionCard title="Quick Citizen Actions" description="Fast options for waste management">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/dashboard/house-owner/pickups"
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 p-3 text-center transition hover:border-emerald-500 hover:bg-emerald-50/50"
              >
                <Clock className="h-6 w-6 text-emerald-600 mb-1" />
                <span className="text-xs font-semibold text-slate-800">My Pickups</span>
              </Link>
              <Link
                href="/dashboard/house-owner/waste-scanner"
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 p-3 text-center transition hover:border-indigo-500 hover:bg-indigo-50/50"
              >
                <Scan className="h-6 w-6 text-indigo-600 mb-1" />
                <span className="text-xs font-semibold text-slate-800">Scan Waste</span>
              </Link>
              <Link
                href="/dashboard/house-owner/rewards"
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 p-3 text-center transition hover:border-amber-500 hover:bg-amber-50/50"
              >
                <Award className="h-6 w-6 text-amber-600 mb-1" />
                <span className="text-xs font-semibold text-slate-800">Rewards</span>
              </Link>
              <Link
                href="/dashboard/house-owner/complaints"
                className="flex flex-col items-center justify-center rounded-xl border border-slate-200 p-3 text-center transition hover:border-rose-500 hover:bg-rose-50/50"
              >
                <AlertCircle className="h-6 w-6 text-rose-600 mb-1" />
                <span className="text-xs font-semibold text-slate-800">Complaints</span>
              </Link>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
