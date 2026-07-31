'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, RefreshCw, Keyboard, CheckCircle, AlertCircle } from 'lucide-react';
import { HouseQRPayload } from '@smart-waste/shared';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (payload: HouseQRPayload, rawCode: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
}) => {
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [useManualInput, setUseManualInput] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!isOpen || useManualInput) return;

    let html5QrcodeScanner: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        setScannerError(null);
        html5QrcodeScanner = new Html5Qrcode('qr-reader-container');
        scannerRef.current = html5QrcodeScanner;

        await html5QrcodeScanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            handleCodeScanned(decodedText);
          },
          () => {
            // Frame error - expected during continuous scan
          }
        );
        setIsScanning(true);
      } catch (err: any) {
        console.warn('Camera access error:', err);
        setScannerError(
          err?.message || 'Camera permission denied or camera not available on this device.'
        );
        setIsScanning(false);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current
          .stop()
          .catch(() => {})
          .finally(() => {
            scannerRef.current = null;
          });
      }
    };
  }, [isOpen, useManualInput]);

  const handleCodeScanned = (decodedText: string) => {
    // Play audio beep
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch {
      // Audio context ignored if restricted
    }

    let parsedPayload: HouseQRPayload;
    try {
      const obj = JSON.parse(decodedText);
      if (obj.house && obj.sig) {
        parsedPayload = {
          v: obj.v || 1,
          house: obj.house,
          sig: obj.sig,
        };
      } else {
        parsedPayload = { v: 1, house: decodedText, sig: 'legacy_unverified' };
      }
    } catch {
      parsedPayload = { v: 1, house: decodedText, sig: 'legacy_unverified' };
    }

    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch(() => {});
    }

    onScanSuccess(parsedPayload, decodedText);
    onClose();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    const code = manualCode.trim();
    onScanSuccess({ v: 1, house: code, sig: 'manual_entry' }, code);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl space-y-4">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-slate-100 text-sm">Scan House Door Tag</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {!useManualInput ? (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[280px] flex items-center justify-center">
                <div id="qr-reader-container" className="w-full h-full" />

                {scannerError && (
                  <div className="absolute inset-0 bg-slate-950/90 p-6 flex flex-col items-center justify-center text-center space-y-3 z-10">
                    <AlertCircle className="w-10 h-10 text-rose-400" />
                    <p className="text-xs text-slate-300">{scannerError}</p>
                    <button
                      onClick={() => setUseManualInput(true)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                    >
                      Enter Code Manually
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Align QR within frame
                </span>
                <button
                  onClick={() => setUseManualInput(true)}
                  className="text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  Manual Entry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  House Public Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. HSE_a1b2c3d4"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono text-sm"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setUseManualInput(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Back to Camera
                </button>
                <button
                  type="submit"
                  disabled={!manualCode.trim()}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs disabled:opacity-50"
                >
                  Submit Code
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
