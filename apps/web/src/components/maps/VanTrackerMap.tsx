'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSocket } from '@/context/SocketContext';
import { MapMarkerItem } from './BaseMap';

const BaseMap = dynamic(() => import('./BaseMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full rounded-2xl bg-slate-950 flex items-center justify-center text-slate-500 text-xs">
      Loading Live Pedal Van Map...
    </div>
  ),
});

interface VanTrackerMapProps {
  initialVans?: {
    id: string;
    vanNo: string;
    latitude: number;
    longitude: number;
    currentLoad: number;
    maxLoadKg: number;
  }[];
  routeCoords?: [number, number][];
}

export const VanTrackerMap: React.FC<VanTrackerMapProps> = ({
  initialVans = [],
  routeCoords = [],
}) => {
  const [vans, setVans] = useState(initialVans);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleVanLocation = (data: { vanId: string; latitude: number; longitude: number }) => {
      setVans((prev) =>
        prev.map((v) =>
          v.id === data.vanId ? { ...v, latitude: data.latitude, longitude: data.longitude } : v
        )
      );
    };

    socket.on('van:location-updated', handleVanLocation);

    return () => {
      socket.off('van:location-updated', handleVanLocation);
    };
  }, [socket]);

  const markers: MapMarkerItem[] = vans.map((v) => ({
    id: v.id,
    latitude: v.latitude,
    longitude: v.longitude,
    title: `Manual Pedal Van ${v.vanNo}`,
    description: `Load: ${v.currentLoad}/${v.maxLoadKg} kg • Pedal Powered (Zero Fuel)`,
    type: 'van',
  }));

  const center: [number, number] =
    vans.length > 0 && vans[0].latitude ? [vans[0].latitude, vans[0].longitude] : [23.8103, 90.4125];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          Live GPS Pedal Van Tracker (Cycling Route)
        </span>
        <span>{vans.length} active vans</span>
      </div>
      <BaseMap
        center={center}
        markers={markers}
        polylineCoords={routeCoords}
        polylineColor="#10b981"
      />
    </div>
  );
};
