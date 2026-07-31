'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { Compass, Truck } from 'lucide-react';

export default function LandfillDispatchPage() {
  const [selectedTruck, setSelectedTruck] = useState('TRUCK-101');
  const [targetSTS, setTargetSTS] = useState('Gulshan STS #01');

  const handleManualDispatch = () => {
    alert(`Motorized ${selectedTruck} successfully dispatched to ${targetSTS}!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manual Truck Dispatch Console"
        description="Final decision authority for dispatching heavy motorized haulage trucks to municipal STSs."
        breadcrumb="Landfill Manager / Dispatch"
      />

      <SectionCard
        title="Manual Truck Dispatch Form"
        description="Manager final authorization required for fleet deployment"
      >
        <div className="space-y-4 max-w-xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Target STS Request
            </label>
            <select
              value={targetSTS}
              onChange={(e) => setTargetSTS(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="Gulshan STS #01">Gulshan STS #01 (88% Full • 12.0 Tons)</option>
              <option value="Banani STS #02">Banani STS #02 (79% Full • 10.0 Tons)</option>
              <option value="Uttara STS #01">Uttara STS #01 (72% Full • 8.5 Tons)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Motorized Truck
            </label>
            <select
              value={selectedTruck}
              onChange={(e) => setSelectedTruck(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="TRUCK-101">TRUCK-101 (15 Ton • Available • 4.5 hrs remaining)</option>
              <option value="TRUCK-102">TRUCK-102 (12 Ton • Available • 3.0 hrs remaining)</option>
            </select>
          </div>

          <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
            ⚠️ <strong>Manager Confirmation Rule:</strong> Dispatching will commit driver hours and fuel budget. Automatic auto-dispatch is disabled by municipal policy.
          </p>

          <button
            type="button"
            onClick={handleManualDispatch}
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <Compass className="h-4 w-4" /> Authorize & Dispatch Truck Now
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
