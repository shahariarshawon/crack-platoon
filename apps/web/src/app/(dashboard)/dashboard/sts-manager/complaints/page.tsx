import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export default function STSComplaintsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="STS Local Complaints"
        description="Review local area citizen grievances regarding STS odor or transport spillages."
        breadcrumb="STS Manager / Complaints"
      />

      <SectionCard title="Station Area Grievances" description="Local Ward complaints logged">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">CMP-STS-109</span>
                <StatusBadge status="In Progress" />
              </div>
              <p className="text-xs text-slate-600 mt-1">Odor control request during peak unloading hours.</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">2 hours ago</span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
