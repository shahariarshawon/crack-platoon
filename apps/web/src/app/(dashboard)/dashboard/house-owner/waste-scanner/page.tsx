'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { WasteScannerModal } from '@/components/ai/WasteScannerModal';
import { Camera, Sparkles, History, CheckCircle2 } from 'lucide-react';

export default function HouseOwnerWasteScannerPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastScan, setLastScan] = useState<any | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Waste Classifier"
        description="Scan household waste items with Gemini AI to identify Bangladeshi waste separation categories and guidance."
        breadcrumb="House Owner / AI Scanner"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Gemini AI Scanner" description="Real-time camera or photo file upload">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/30 bg-emerald-950/10 p-8 text-center min-h-[260px] space-y-4">
            <div className="p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Sparkles className="h-10 w-10 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Live Gemini 2.5 Flash Classifier</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Classifies waste into Organic, Recyclable, Non-Recyclable, or Mixed with separation rules tailored for Bangladesh.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 transition"
            >
              <Camera className="h-4 w-4" /> Open AI Waste Camera
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Latest Classification Result" description="Item detection metrics & guidance">
          {lastScan ? (
            <div className="space-y-4 p-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase">Category</span>
                  <h3 className="text-lg font-extrabold text-emerald-400">
                    {lastScan.aiResult?.wasteType || 'COMPLETED'}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 font-semibold">Confidence</span>
                  <p className="text-lg font-bold text-slate-100">
                    {Math.round((lastScan.aiResult?.confidence || 0) * 100)}%
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-2 text-slate-300">
                <span className="font-bold text-emerald-400 block">Separation Instruction:</span>
                <p>{lastScan.aiResult?.separationInstruction || 'Place waste in appropriate bin.'}</p>
                <p className="text-emerald-400 font-medium">⭐ Separation score verified during pedal van collection.</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 text-xs">
              <History className="h-10 w-10 mb-2" />
              <p>No recent scan performed in this session.</p>
            </div>
          )}
        </SectionCard>
      </div>

      <WasteScannerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onScanComplete={(scanData) => setLastScan(scanData)}
      />
    </div>
  );
}
