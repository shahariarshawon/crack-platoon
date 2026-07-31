'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Camera, Check, RefreshCw, Scan, Upload, Zap } from 'lucide-react';

export default function HouseOwnerWasteScannerPage() {
  const [scanned, setScanned] = useState(false);
  const [category, setCategory] = useState<'ORGANIC' | 'RECYCLABLE' | 'HAZARDOUS'>('RECYCLABLE');

  const handleSimulateScan = () => {
    setScanned(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Waste Scanner"
        description="Scan household waste items to identify separation category and earn bonus points."
        breadcrumb="House Owner / Scanner"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Scanner Viewfinder Card */}
        <SectionCard title="Camera Viewfinder" description="Point camera at waste item or upload photo">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 p-8 text-center min-h-[260px]">
            <Camera className="h-12 w-12 text-indigo-500 mb-3" />
            <p className="text-sm font-semibold text-slate-800">Camera Scanner Placeholder</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              AI camera model integration ready for real-time item detection.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSimulateScan}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 shadow-xs"
              >
                <Zap className="h-4 w-4" /> Simulate Camera Capture
              </button>
              <button
                type="button"
                onClick={handleSimulateScan}
                className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Upload className="h-4 w-4" /> Upload Image
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Scan Results Card */}
        <SectionCard title="AI Classification Result" description="Item detection metrics and separation guide">
          {scanned ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase">Detected Category</span>
                  <h3 className="text-lg font-bold text-indigo-900">{category}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 font-semibold">Confidence Score</span>
                  <p className="text-lg font-extrabold text-emerald-600">96.4%</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2">
                <p className="font-bold text-slate-800">Separation Instruction:</p>
                <p className="text-slate-600">
                  Rinse plastic container thoroughly before placing in the blue Recyclables bin. Keep dry and free of organic food residue.
                </p>
                <p className="font-semibold text-emerald-700">⭐ Earns +25 Bonus Citizen Points upon verification!</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => alert('Result confirmed!')}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" /> Confirm Result
                </button>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                >
                  <option value="ORGANIC">Change: ORGANIC</option>
                  <option value="RECYCLABLE">Change: RECYCLABLE</option>
                  <option value="HAZARDOUS">Change: HAZARDOUS</option>
                </select>

                <button
                  type="button"
                  onClick={() => setScanned(false)}
                  className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <Scan className="h-10 w-10 mb-2" />
              <p className="text-xs font-medium">Capture or upload an image to see AI classification</p>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
