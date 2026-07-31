import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function AreaHeadRewardsPage() {
  const data = await dashboardService.getAreaHeadDashboard();
  const rewards = data.rewardSummary;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward Reward Participation"
        description="Oversight of citizen waste separation streaks and reward eligibility."
        breadcrumb="Area Head / Rewards"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Participating Households</span>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{rewards.participatingHouseholds}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Proper Separation Rate</span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{rewards.properSeparationRatePercent}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Longest Streak</span>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{rewards.longestStreakDays} Days</p>
        </div>
      </div>
    </div>
  );
}
