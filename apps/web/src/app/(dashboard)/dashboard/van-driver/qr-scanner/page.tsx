'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { CheckCircle2, QrCode, Scan, ShieldCheck } from 'lucide-react';

export default function VanDriverQRScannerPage() {
  const [houseIdInput, setHouseIdInput] = useState('');
  const [scannedHouse, setScannedHouse] = useState<string | null>(null);
  const [collectedKg, setCollectedKg] = useState(6.5);
  const [wasteCategory, setWasteCategory] = useState('ORGANIC');
  const [isSeparated, setIsSeparated] = useState(true);

  const handleSimulateScan = () => {
    setScannedHouse('House #12/A (QR-GUL-001)');
  };

  const handleConfirmPickup = () => {
    alert(`Pickup confirmed for ${scannedHouse} with ${collectedKg} kg!`);
    setScannedHouse(null);
    setHouseIdInput('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Door QR Code Scanner"
        description="Verify house identity via digital QR code scanner before recording waste weight."
        breadcrumb="Van Driver / QR Scanner"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Camera Viewfinder & Manual Fallback */}
        <SectionCard title="Door QR Scanner Viewfinder" description="Scan QR code attached at citizen main door">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-8 text-center min-h-[240px]">
            <QrCode className="h-12 w-12 text-emerald-600 mb-3" />
            <p className="text-sm font-semibold text-slate-800">QR Code Camera Viewfinder</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Scanner camera active. Align house QR code within frame.
            </p>

            <button
              type="button"
              onClick={handleSimulateScan}
              className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              <Scan className="h-4 w-4" /> Simulate QR Scan
            </button>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Manual House ID Fallback
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={houseIdInput}
                onChange={(e) => setHouseIdInput(e.target.value)}
                placeholder="e.g. HOLD-8823 or QR-GUL-001"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setScannedHouse(houseIdInput || 'House #12/A')}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Find House
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Verification & Collection Form */}
        <SectionCard title="Active Collection Entry" description="Log verified weight and separation">
          {scannedHouse ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-bold uppercase text-emerald-800">Scanned House</p>
                <p className="text-base font-extrabold text-slate-900">{scannedHouse}</p>
                <p className="text-xs text-slate-600">Ward 01 - Gulshan • Road #4, Block B</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Collected Waste Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={collectedKg}
                  onChange={(e) => setCollectedKg(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Waste Category
                </label>
                <select
                  value={wasteCategory}
                  onChange={(e) => setWasteCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                >
                  <option value="ORGANIC">ORGANIC (Kitchen / Food)</option>
                  <option value="RECYCLABLE">RECYCLABLE (Plastics / Metals / Paper)</option>
                  <option value="INORGANIC">INORGANIC (General)</option>
                  <option value="HAZARDOUS">HAZARDOUS (E-waste)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sepCheck"
                  checked={isSeparated}
                  onChange={(e) => setIsSeparated(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-600"
                />
                <label htmlFor="sepCheck" className="text-xs font-semibold text-slate-800">
                  Separation Verified (House owner separated waste properly)
                </label>
              </div>

              <button
                type="button"
                onClick={handleConfirmPickup}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-5 w-5" /> Confirm Pickup & Award Points
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <ShieldCheck className="h-10 w-10 mb-2" />
              <p className="text-xs font-medium">Scan door QR code to open pickup log form</p>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
