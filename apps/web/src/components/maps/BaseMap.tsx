'use client';

import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet icon paths in Next.js build
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export interface MapMarkerItem {
  id: string;
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  type?: 'house' | 'van' | 'sts' | 'landfill' | 'truck';
}

interface BaseMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarkerItem[];
  polylineCoords?: [number, number][];
  polylineColor?: string;
  className?: string;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export const BaseMap: React.FC<BaseMapProps> = ({
  center = [23.8103, 90.4125], // Default Dhaka
  zoom = 13,
  markers = [],
  polylineCoords = [],
  polylineColor = '#10b981',
  className = 'h-[400px] w-full rounded-2xl overflow-hidden shadow-xl border border-slate-800',
}) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={`${className} bg-slate-950 flex items-center justify-center text-slate-500 text-xs`}>
        Loading Map Infrastructure...
      </div>
    );
  }

  const tileUrl = process.env.NEXT_PUBLIC_OSM_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
      >
        <RecenterMap center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={tileUrl}
        />

        {markers.map((m) => (
          <Marker key={m.id} position={[m.latitude, m.longitude]}>
            <Popup>
              <div className="p-1 text-slate-900 font-sans">
                <p className="font-bold text-xs">{m.title || 'Location Pin'}</p>
                {m.description && <p className="text-[11px] text-slate-600">{m.description}</p>}
              </div>
            </Popup>
          </Marker>
        ))}

        {polylineCoords.length > 1 && (
          <Polyline
            positions={polylineCoords}
            pathOptions={{ color: polylineColor, weight: 4, opacity: 0.85, dashArray: polylineColor === '#06b6d4' ? '8, 8' : undefined }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default BaseMap;
