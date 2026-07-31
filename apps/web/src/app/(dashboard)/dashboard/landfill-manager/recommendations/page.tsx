import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { ShieldCheck } from 'lucide-react';

export default async function LandfillRecommendationsPage() {
  const data = await dashboardService.getLandfillManagerDashboard();
  const rec = data.recommendedTruck;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Dispatch Recommendation Engine"
        description="Multi-factor algorithmic scoring to assign optimal motorized truck to STS requests."
        breadcrumb="Landfill Manager / Recommendations"
      />

      <SectionCard title="Primary Recommendation" description={`For Gulshan STS #01 (12.0 Tons requested)`}>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-indigo-600" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">Recommended Vehicle: {rec.truckId}</h3>
                <p className="text-xs text-slate-500">Est. Trip Duration: ~{rec.estimatedTripMinutes} mins</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-600 px-4 py-1 text-sm font-extrabold text-white">
              {rec.recommendationScore} / 100 Score
            </span>
          </div>

          <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-indigo-100">
            {rec.reason}
          </p>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
            <div className="rounded-xl bg-white p-3 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Capacity Match</span>
              <p className="text-lg font-extrabold text-indigo-600">{rec.capacityScore}%</p>
            </div>
            <div className="rounded-xl bg-white p-3 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Distance Score</span>
              <p className="text-lg font-extrabold text-indigo-600">{rec.distanceScore}%</p>
            </div>
            <div className="rounded-xl bg-white p-3 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Driving Hour Safety</span>
              <p className="text-lg font-extrabold text-indigo-600">{rec.drivingHourScore}%</p>
            </div>
            <div className="rounded-xl bg-white p-3 border border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Fuel Efficiency</span>
              <p className="text-lg font-extrabold text-indigo-600">{rec.fuelEfficiencyScore}%</p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
