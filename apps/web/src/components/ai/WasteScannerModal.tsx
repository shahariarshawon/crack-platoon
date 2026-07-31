'use client';

import React, { useRef, useState } from 'react';
import { Sparkles, Camera, Upload, CheckCircle2, AlertTriangle, RefreshCw, X, ChevronRight } from 'lucide-react';
import { AllowedWasteType } from '@smart-waste/shared';

interface WasteScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete?: (scanData: any) => void;
}

export const WasteScannerModal: React.FC<WasteScannerModalProps> = ({
  isOpen,
  onClose,
  onScanComplete,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [correctedType, setCorrectedType] = useState<AllowedWasteType | ''>('');
  const [isSubmittingCorrection, setIsSubmittingCorrection] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch {
      setError('Unable to access camera. Please upload an image file instead.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPreviewUrl(dataUrl);
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      stopCamera();
    }
  };

  const analyzeImage = async () => {
    if (!previewUrl && !file) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

      const formData = new FormData();
      if (file) {
        formData.append('image', file);
      } else if (previewUrl) {
        formData.append('imageBase64', previewUrl);
      }

      const res = await fetch(`${baseUrl}/waste-scans/classify`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'AI Classification failed');
      }

      setResult(json.data);
      if (onScanComplete) {
        onScanComplete(json.data);
      }
    } catch (err: any) {
      setError(err.message || 'AI classification error. Please try selecting the category manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCorrectionSubmit = async () => {
    if (!result?.scanId || !correctedType) return;
    setIsSubmittingCorrection(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

      await fetch(`${baseUrl}/waste-scans/${result.scanId}/correction`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ownerCorrectedType: correctedType }),
      });

      setResult((prev: any) => ({
        ...prev,
        aiResult: { ...prev.aiResult, wasteType: correctedType },
      }));
      setCorrectedType('');
    } catch {
      // Ignored
    } finally {
      setIsSubmittingCorrection(false);
    }
  };

  const resetAll = () => {
    stopCamera();
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-slate-100 text-sm">Gemini AI Waste Classifier</h3>
          </div>
          <button
            onClick={() => {
              resetAll();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {!result ? (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[240px] flex items-center justify-center">
                {isCameraActive ? (
                  <div className="relative w-full h-full">
                    <video ref={videoRef} className="w-full h-56 object-cover" />
                    <button
                      onClick={capturePhoto}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg"
                    >
                      Capture Frame
                    </button>
                  </div>
                ) : previewUrl ? (
                  <div className="relative w-full h-56">
                    <img src={previewUrl} alt="Waste Preview" className="w-full h-full object-cover" />
                    <button
                      onClick={resetAll}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="p-6 text-center space-y-3">
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={startCamera}
                        className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2"
                      >
                        <Camera className="w-4 h-4 text-emerald-400" />
                        Open Camera
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2"
                      >
                        <Upload className="w-4 h-4 text-cyan-400" />
                        Upload Image
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500">Supported formats: JPEG, PNG, WEBP (Max 5MB)</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {previewUrl && (
                <button
                  onClick={analyzeImage}
                  disabled={isAnalyzing}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Analyzing with Gemini AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Run AI Waste Classification
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-semibold text-slate-400">Classification Result</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    {result.aiResult?.wasteType || 'UNKNOWN'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>AI Confidence Score</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {Math.round((result.aiResult?.confidence || 0) * 100)}%
                  </span>
                </div>

                {result.aiResult?.detectedItems?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-slate-500">Detected Items:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.aiResult.detectedItems.map((item: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[11px]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                  <span className="font-semibold text-emerald-400 block">Separation Guidance:</span>
                  <p>{result.aiResult?.separationInstruction || 'Place waste in designated bin.'}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <span className="text-xs font-semibold text-slate-300 block">
                  Incorrect classification? Manual correction:
                </span>
                <div className="flex gap-2">
                  <select
                    value={correctedType}
                    onChange={(e) => setCorrectedType(e.target.value as AllowedWasteType)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none"
                  >
                    <option value="">Select Correct Category</option>
                    <option value="ORGANIC">ORGANIC</option>
                    <option value="RECYCLABLE">RECYCLABLE</option>
                    <option value="NON_RECYCLABLE">NON_RECYCLABLE</option>
                    <option value="MIXED">MIXED</option>
                  </select>
                  <button
                    onClick={handleCorrectionSubmit}
                    disabled={!correctedType || isSubmittingCorrection}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </div>

              <button
                onClick={resetAll}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Scan Another Image
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
