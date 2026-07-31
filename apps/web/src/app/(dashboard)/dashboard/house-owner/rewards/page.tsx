import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ProgressCard } from '@/components/dashboard/ProgressCard';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { Award, Flame, Gift, ShieldCheck } from 'lucide-react';

export default async function HouseOwnerRewardsPage() {
  const data = await dashboardService.getHouseOwnerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Citizen Rewards"
        description="Earn municipal tax rebates and utility vouchers by practicing source waste segregation."
        breadcrumb="House Owner / Rewards"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Balance Points"
          value={`${data.rewards.totalPoints} pts`}
          icon={Award}
          trend="Active"
        />
        <StatCard
          label="Separation Streak"
          value={`${data.rewards.streakDays} Days`}
          icon={Flame}
          trend="🔥 Active Streak"
        />
        <StatCard
          label="Verification Rate"
          value="98.5%"
          icon={ShieldCheck}
          supportingText="100% QR Verified Pickups"
        />
      </div>

      <ProgressCard
        label="Quarterly Holding Tax Rebate Progress (500 Pts Target)"
        currentValue={data.rewards.totalPoints}
        maximumValue={data.rewards.nextTargetPoints}
        unit="pts"
        percentage={Math.round((data.rewards.totalPoints / data.rewards.nextTargetPoints) * 100)}
        statusLabel="160 Pts Remaining"
      />

      <SectionCard title="Reward History & Claims" description="Points earned from proper waste separation">
        <div className="space-y-3">
          {data.recentHistory.map((item: any) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Gift className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.wasteType} Separation</p>
                  <p className="text-xs text-slate-500">Date: {item.date} • {item.kgCollected} kg</p>
                </div>
              </div>
              <span className="font-extrabold text-emerald-600 text-sm">+{item.pointsEarned} Pts</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
