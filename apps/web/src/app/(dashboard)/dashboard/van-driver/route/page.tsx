import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { MapPin } from 'lucide-react';

export default async function VanDriverRoutePage() {
  const data = await dashboardService.getVanDriverDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suggested Collection Route"
        description="Optimized shortest route for manual pedal van collection in Ward 01."
        breadcrumb="Van Driver / Route"
      />

      <SectionCard title="Sequential Route Stops" description="Shortest pedal path to save driver effort">
        <div className="space-y-3">
          {data.currentRoute.map((stop: any) => (
            <div
              key={stop.stopOrder}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">
                  #{stop.stopOrder}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{stop.houseId}</p>
                  <p className="text-xs text-slate-500">{stop.address}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg">
                ~{stop.kg} kg
              </span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
