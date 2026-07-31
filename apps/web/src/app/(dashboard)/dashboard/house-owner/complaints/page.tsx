import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';

export default async function HouseOwnerComplaintsPage() {
  const data = await dashboardService.getHouseOwnerDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Complaints & Service Tickets"
        description="Report uncollected waste, driver delays, or irregular pickup service."
        breadcrumb="House Owner / Complaints"
        action={
          <button
            type="button"
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 shadow-xs"
          >
            Submit New Ticket
          </button>
        }
      />

      <SectionCard title="Active & History Complaints" description="Track ticket resolution progress">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">TICKET #CMP-402</span>
                <StatusBadge status="In Progress" />
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Category: Delayed Collection • Reported 2 hours ago
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Description: Van driver did not arrive by 9:00 AM schedule.
              </p>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
              Assigned: Ward Inspector
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
