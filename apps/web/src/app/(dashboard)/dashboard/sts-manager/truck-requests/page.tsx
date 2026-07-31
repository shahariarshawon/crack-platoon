'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { Truck } from 'lucide-react';

export default function STSTruckRequestsPage() {
  const [requestedTons, setRequestedTons] = useState(12.0);
  const [truckCapacity, setTruckCapacity] = useState('15');
  const [priority, setPriority] = useState('HIGH');
  const [notes, setNotes] = useState('Gulshan STS nearing 88% capacity. Urgent clearance required.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Truck dispatch request submitted for ${requestedTons} tons (${priority} priority)!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Motorized Truck Dispatch Request"
        description="Request heavy motorized truck haulage from Central Landfill Management."
        breadcrumb="STS Manager / Truck Requests"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="Current Station Status" description="Live capacity metrics for Gulshan STS #01">
          <div className="space-y-3 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 p-3 border border-slate-200">
              <span className="text-slate-500 font-semibold">Current Fullness:</span>
              <span className="font-extrabold text-rose-600">88%</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 p-3 border border-slate-200">
              <span className="text-slate-500 font-semibold">Stored Waste:</span>
              <span className="font-bold text-slate-900">17.6 Tons</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 p-3 border border-slate-200">
              <span className="text-slate-500 font-semibold">Max Capacity:</span>
              <span className="font-bold text-slate-900">20.0 Tons</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Dispatch Request Form"
          description="Submit request parameters to Landfill Central"
          className="lg:col-span-2"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Requested Collection Amount (Tons)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={requestedTons}
                  onChange={(e) => setRequestedTons(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Required Truck Capacity
                </label>
                <select
                  value={truckCapacity}
                  onChange={(e) => setTruckCapacity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
                >
                  <option value="12">12 Ton Standard Truck</option>
                  <option value="15">15 Ton Heavy Motorized Truck</option>
                  <option value="20">20 Ton Multi-Axle Truck</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
              >
                <option value="URGENT">URGENT (Fullness &gt; 85%)</option>
                <option value="HIGH">HIGH (Fullness &gt; 70%)</option>
                <option value="NORMAL">NORMAL (Routine haulage)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Request Notes / Special Instructions
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
              />
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white shadow-xs hover:bg-purple-700 transition"
            >
              <Truck className="h-4 w-4" /> Submit Truck Request
            </button>
          </form>
        </SectionCard>
      </div>
    </div>
  );
}
