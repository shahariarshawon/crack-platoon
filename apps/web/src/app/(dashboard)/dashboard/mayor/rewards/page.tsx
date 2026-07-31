import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Award, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';

export default function MayorRewardsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reward & Tax Rebate Administration"
        description="City-wide citizen reward program administration and fraud prevention."
        breadcrumb="Mayor / Rewards"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
        <StatCard label="Eligible Households" value="1,450" icon={Award} />
        <StatCard label="Pending Approvals" value="18" icon={Clock} />
        <StatCard label="Approved Rewards" value="432" icon={CheckCircle2} />
        <StatCard label="Rewarded Households" value="414" icon={CheckCircle2} />
        <StatCard label="Suspicious Records" value="1" icon={ShieldAlert} trend="⚠️ Flagged" />
      </div>

      <SectionCard title="Suspicious & Flagged Reward Audit Logs" description="Prevent gaming and fraud">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/50 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">FLAGGED ENTRY #AUD-882</span>
                <StatusBadge status="Flagged" />
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Reason: Unusually high weight claimed (45 kg organic waste in 1 day).
              </p>
            </div>
            <button className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">
              Audit Record
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
