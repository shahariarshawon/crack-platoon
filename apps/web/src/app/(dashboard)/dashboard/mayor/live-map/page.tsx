import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { MapPin, Navigation } from 'lucide-react';

export default async function MayorLiveMapPage() {
  const data = await dashboardService.getMayorDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="City Live GIS Map"
        description="Real-time geo-spatial map showing STSs, Landfill, Manual Pedal Vans, Motorized Trucks, and active collection routes."
        breadcrumb="Mayor / Live Map"
      />

      <SectionCard title="City Geo-Spatial Map Console" description="Ready for Leaflet / Mapbox GIS integration">
        <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/30 p-8 text-center min-h-[380px]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg mb-3">
            <Navigation className="h-8 w-8 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">GIS Live Tracking Map Interface</h3>
          <p className="mt-1 text-xs text-slate-500 max-w-md">
            Showing 4 STSs, 1 Landfill, 85 Pedal Vans, 18 Motorized Heavy Dump Trucks, 142 Active Pickups, and optimized collection routes.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 max-w-xl w-full text-xs">
            <div className="rounded-xl border border-emerald-200 bg-white p-2.5 font-bold text-emerald-800">
              📍 4 STS Hubs
            </div>
            <div className="rounded-xl border border-indigo-200 bg-white p-2.5 font-bold text-indigo-800">
              🏗️ 1 Central Landfill
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-2.5 font-bold text-amber-800">
              🚲 85 Pedal Vans
            </div>
            <div className="rounded-xl border border-purple-200 bg-white p-2.5 font-bold text-purple-800">
              🚛 18 Heavy Trucks
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <h4 className="text-sm font-bold text-slate-900 mb-2">Live Fleet & Facility Markers</h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.mapMarkers.map((marker: any) => (
              <div key={marker.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-white">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{marker.name}</p>
                    <p className="text-[10px] text-slate-400">Lat: {marker.lat}, Lng: {marker.lng}</p>
                  </div>
                </div>
                <StatusBadge status={marker.status} />
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
