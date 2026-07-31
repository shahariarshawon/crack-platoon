'use client';

import React, { useState } from 'react';
import { Printer, Download, RefreshCw, ShieldCheck, QrCode as QrIcon } from 'lucide-react';

interface HouseQRCardProps {
  houseId: string;
  qrData?: {
    publicCode: string;
    version: number;
    qrDataUrl?: string;
    houseNo?: string;
    holdingNo?: string;
    address?: string;
    areaName?: string;
  };
  onRotate?: () => Promise<void>;
  isLoading?: boolean;
}

export const HouseQRCard: React.FC<HouseQRCardProps> = ({
  houseId,
  qrData,
  onRotate,
  isLoading = false,
}) => {
  const [isRotating, setIsRotating] = useState(false);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleDownload = () => {
    if (!qrData?.qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrData.qrDataUrl;
    link.download = `House-QR-${qrData.publicCode || houseId}.png`;
    link.click();
  };

  const handleRotateClick = async () => {
    if (!onRotate) return;
    if (confirm('Are you sure you want to rotate your House QR Code? Old printed codes will become invalid for waste pickup verification.')) {
      setIsRotating(true);
      try {
        await onRotate();
      } finally {
        setIsRotating(false);
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Print Specific Outer CSS Container */}
      <div id="printable-qr-card" className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden print:border-black print:bg-white print:text-black">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none print:hidden" />

        <div className="flex items-center justify-between border-b border-slate-800 print:border-slate-300 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 print:bg-emerald-100 print:text-emerald-800">
              <QrIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 print:text-slate-900 text-lg">Smart Waste Collection QR</h3>
              <p className="text-xs text-slate-400 print:text-slate-600">Verified House Door Tag • Bangladesh</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold print:border-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>HMAC Signed</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-inner border border-slate-200">
            {qrData?.qrDataUrl ? (
              <img
                src={qrData.qrDataUrl}
                alt="House Waste Pickup QR Code"
                className="w-48 h-48 object-contain"
              />
            ) : (
              <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                {isLoading ? 'Generating QR...' : 'No QR available'}
              </div>
            )}
            <span className="mt-2 font-mono text-slate-900 font-extrabold text-sm tracking-wider">
              {qrData?.publicCode || 'HSE_...'}
            </span>
          </div>

          <div className="flex-1 space-y-3 text-center md:text-left">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 print:text-slate-600 uppercase tracking-wider">Holding Address</span>
              <p className="font-bold text-slate-100 print:text-slate-900 text-base">{qrData?.address || 'House Location Registered'}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/50 print:bg-slate-100 border border-slate-700/50 print:border-slate-300">
                <span className="text-slate-400 print:text-slate-600 block text-[10px]">House No</span>
                <span className="font-semibold text-slate-200 print:text-slate-800">{qrData?.houseNo || 'N/A'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/50 print:bg-slate-100 border border-slate-700/50 print:border-slate-300">
                <span className="text-slate-400 print:text-slate-600 block text-[10px]">Holding No</span>
                <span className="font-semibold text-slate-200 print:text-slate-800">{qrData?.holdingNo || 'N/A'}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 print:text-slate-600 italic">
              Stick this QR code at your door entrance. Pedal van collectors scan this code for instant pickup verification & reward point credit.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons (Hidden on Print) */}
      <div className="flex flex-wrap items-center justify-end gap-3 print:hidden">
        {onRotate && (
          <button
            onClick={handleRotateClick}
            disabled={isRotating || isLoading}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRotating ? 'animate-spin' : ''}`} />
            <span>Rotate Secret Code</span>
          </button>
        )}

        <button
          onClick={handleDownload}
          disabled={!qrData?.qrDataUrl}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-cyan-400" />
          <span>Download PNG</span>
        </button>

        <button
          onClick={handlePrint}
          disabled={!qrData?.qrDataUrl}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          <Printer className="w-4 h-4" />
          <span>Print Tag</span>
        </button>
      </div>

      {/* Embedded CSS for Print Mode */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-qr-card, #printable-qr-card * {
            visibility: visible;
          }
          #printable-qr-card {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
