'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { QRScannerModal } from '@/components/qr/QRScannerModal';
import { CheckCircle2, QrCode, Scan, ShieldCheck, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import { HouseQRPayload } from '@smart-waste/shared';

export default function VanDriverQRScannerPage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedPayload, setScannedPayload] = useState<HouseQRPayload | null>(null);
  const [rawCode, setRawCode] = useState<string | null>(null);
  const [pickupIdInput, setPickupIdInput] = useState('');

  const [collectedKg, setCollectedKg] = useState(5.0);
  const [wasteCategory, setWasteCategory] = useState('ORGANIC');
  const [separationStatus, setSeparationStatus] = useState<'PROPERLY_SEPARATED' | 'NOT_SEPARATED' | 'MIXED'>('PROPERLY_SEPARATED');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleScanSuccess = (payload: HouseQRPayload, code: string) => {
    setScannedPayload(payload);
    setRawCode(code);
  };

  const handleConfirmPickup = async () => {
    if (!scannedPayload && !rawCode) return;
    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      // Get current driver GPS
      const coords = await new Promise<{ latitude: number; longitude: number }>((resolve) => {
        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
            () => resolve({ latitude: 23.8103, longitude: 90.4125 }),
            { timeout: 5000 }
          );
        } else {
          resolve({ latitude: 23.8103, longitude: 90.4125 });
        }
      });

      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

      const targetPickupId = pickupIdInput.trim() || 'active-pickup';

      const res = await fetch(`${baseUrl}/pickups/${targetPickupId}/confirm-qr`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          qrPayload: scannedPayload,
          houseQrCode: rawCode,
          latitude: coords.latitude,
          longitude: coords.longitude,
          collectedAmount: collectedKg,
          actualWasteType: wasteCategory,
          separationStatus,
          idempotencyKey: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Pickup verification failed');
      }

      setStatusMessage({
        type: 'success',
        text: `Pickup verified! Logged ${collectedKg}kg. ${json.data?.rewardPoints ? `Awarded +${json.data.rewardPoints} points to house owner.` : ''}`,
      });

      setScannedPayload(null);
      setRawCode(null);
      setPickupIdInput('');
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Error processing pickup verification.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Door QR Code Collection Scanner"
        description="Verify signed house QR tag via phone camera, capture driver GPS geofence, and record pedal van load."
        breadcrumb="Van Driver / Door Scanner"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Door Tag Scanner" description="Scan QR code attached to house entrance">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/30 bg-emerald-950/10 p-8 text-center min-h-[240px] space-y-4">
            <div className="p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <QrCode className="h-10 w-10 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Driver Camera Scanner</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Reads signed HMAC QR codes & triggers GPS geofence distance verification.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 transition"
            >
              <Scan className="h-4 w-4" /> Open Camera Scanner
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Verification & Collection Log" description="Log verified weight and separation score">
          {scannedPayload || rawCode ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-emerald-400">Verified House QR Code</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                    Signature Valid
                  </span>
                </div>
                <p className="text-base font-mono font-bold text-slate-100">{scannedPayload?.house || rawCode}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pickup Request ID (Optional for On-Demand)
                </label>
                <input
                  type="text"
                  placeholder="e.g. pickup_123"
                  value={pickupIdInput}
                  onChange={(e) => setPickupIdInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Collected Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={collectedKg}
                  onChange={(e) => setCollectedKg(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100 font-bold outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Verified Waste Type
                </label>
                <select
                  value={wasteCategory}
                  onChange={(e) => setWasteCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500"
                >
                  <option value="ORGANIC">ORGANIC (Kitchen / Food)</option>
                  <option value="RECYCLABLE">RECYCLABLE (Plastics / Metals)</option>
                  <option value="NON_RECYCLABLE">NON_RECYCLABLE (General)</option>
                  <option value="MIXED">MIXED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Separation Status (Controls Citizen Points)
                </label>
                <select
                  value={separationStatus}
                  onChange={(e) => setSeparationStatus(e.target.value as any)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:border-emerald-500"
                >
                  <option value="PROPERLY_SEPARATED">PROPERLY SEPARATED (+20 Reward Points)</option>
                  <option value="NOT_SEPARATED">NOT SEPARATED (0 Points)</option>
                  <option value="MIXED">MIXED (0 Points)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleConfirmPickup}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Verifying GPS & Signature...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" /> Submit Pickup Verification
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 text-xs">
              <ShieldCheck className="h-10 w-10 mb-2" />
              <p>Scan a door QR code to open collection entry form.</p>
            </div>
          )}

          {statusMessage && (
            <div
              className={`p-4 rounded-xl text-xs flex items-center gap-2 mt-4 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}
        </SectionCard>
      </div>

      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}
