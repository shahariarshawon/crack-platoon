import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';

export default function LandfillReceivingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Landfill Waste Receiving Logs"
        description="Record weigh-bridge measurements for incoming motorized trucks arriving from municipal STSs."
        breadcrumb="Landfill Manager / Receiving"
      />

      <SectionCard title="Weigh-Bridge Receiving Archive" description="Daily waste entry logs at Aminbazar">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">ENTRY #REC-901 • TRUCK-102</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Origin: Gulshan STS #01 • Gross Weight: 12.4 Tons</p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">
              Verified Scale Log
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
