import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export default function AreaHeadComplaintsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward Complaint Supervision"
        description="Review and resolve citizen grievances submitted within Ward 01."
        breadcrumb="Area Head / Complaints"
      />

      <SectionCard title="Ward Complaints Registry" description="Managed by Ward Inspector">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">CMP-402</span>
                <StatusBadge status="In Progress" />
              </div>
              <p className="text-xs text-slate-600 mt-1">Delayed collection complaint at Road #4, Block B.</p>
            </div>
            <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
              Assign Action
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
