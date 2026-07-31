'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { VanTrackerMap } from '@/components/maps/VanTrackerMap';
import { MapPin, Navigation, Bike } from 'lucide-react';

export default function VanDriverRoutePage() {
  const [routeData, setRouteData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

        // Fetch pedal van route
        const res = await fetch(`${baseUrl}/location/routes/manual-van`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            start: { latitude: 23.8103, longitude: 90.4125 },
            waypoints: [
              { latitude: 23.812, longitude: 90.414 },
              { latitude: 23.814, longitude: 90.416 },
            ],
            end: { latitude: 23.815, longitude: 90.418 },
          }),
        });

        if (res.ok) {
          const json = await res.json();
          setRouteData(json.data);
        }
      } catch {
        // Ignored
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoute();
  }, []);

  const polylineCoords: [number, number][] = routeData?.geometry?.coordinates
    ? routeData.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng])
    : [
        [23.8103, 90.4125],
        [23.812, 90.414],
        [23.814, 90.416],
        [23.815, 90.418],
      ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Pedal Van Collection Route"
        description="OpenRouteService cycling-regular profile optimized path for pedal-powered Bangladeshi collection van (Zero fuel consumption)."
        breadcrumb="Van Driver / Route Guidance"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SectionCard title="Interactive Map Navigation" description="Cycling route line & live location">
            <VanTrackerMap
              initialVans={[
                {
                  id: 'van-01',
                  vanNo: 'VAN-GUL-01',
                  latitude: 23.8103,
                  longitude: 90.4125,
                  currentLoad: 120,
                  maxLoadKg: 300,
                },
              ]}
              routeCoords={polylineCoords}
            />
          </SectionCard>
        </div>

        <div>
          <SectionCard title="Route Summary" description="Distance & step instructions">
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                  <Bike className="w-5 h-5" />
                  <span>Cycling Profile</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Est. Distance</span>
                  <span className="font-mono font-bold text-slate-100 text-sm">
                    {routeData ? `${(routeData.distanceMeters / 1000).toFixed(2)} km` : '1.85 km'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-400 block">Navigation Steps</span>
                {(routeData?.steps || [
                  { instruction: 'Start at Ward 01 Collection Base', distanceMeters: 400 },
                  { instruction: 'Turn right into Road 4, Block B (Scan House #12)', distanceMeters: 650 },
                  { instruction: 'Continue straight to Ward STS Point', distanceMeters: 800 },
                ]).map((step: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <p>{step.instruction}</p>
                      <span className="text-[10px] text-slate-500">{step.distanceMeters}m</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
