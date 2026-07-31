'use client';

import React, { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { tokenStore } from '@/lib/api/auth-token-store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface House {
  id: string;
  houseNo: string;
  holdingNo: string;
  address: string;
  area: { name: string; code: string };
  qrCode?: { code: string; qrImage?: string | null };
}

interface PickupRequest {
  id: string;
  houseId: string;
  wasteType: string;
  estimatedKg: number;
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  notes?: string | null;
  createdAt: string;
  house?: { houseNo: string; address: string };
}

interface AIResult {
  wasteType: string;
  confidence: number;
  description: string;
  recommendations: string[];
}

export default function CitizenDashboardPage() {
  const { user, logout } = useAuth();
  const [houses, setHouses] = useState<House[]>([]);
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [selectedHouseId, setSelectedHouseId] = useState('');
  const [wasteType, setWasteType] = useState('ORGANIC');
  const [estimatedKg, setEstimatedKg] = useState(5);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // AI Classifier states
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);

  useEffect(() => {
    fetchHouses();
    fetchRequests();
  }, []);

  async function fetchHouses() {
    try {
      const res = await fetch(`${API_BASE_URL}/house-owner/my-houses`, {
        headers: { Authorization: `Bearer ${tokenStore.getToken()}` },
      });
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setHouses(data.data);
        setSelectedHouseId(data.data[0].id);
      }
    } catch (e) {
      console.error('Failed to fetch houses', e);
    }
  }

  async function fetchRequests() {
    try {
      const res = await fetch(`${API_BASE_URL}/house-owner/pickup-requests`, {
        headers: { Authorization: `Bearer ${tokenStore.getToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        setRequests(data.data);
      }
    } catch (e) {
      console.error('Failed to fetch requests', e);
    }
  }

  async function handleCreateRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHouseId) return;

    setSubmitting(true);
    setMsg(null);

    try {
      const res = await fetch(`${API_BASE_URL}/house-owner/pickup-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenStore.getToken()}`,
        },
        body: JSON.stringify({
          houseId: selectedHouseId,
          wasteType,
          estimatedKg: Number(estimatedKg),
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to create pickup request');
      }

      setMsg({ text: 'Pickup request created successfully!', type: 'success' });
      setNotes('');
      fetchRequests();
    } catch (err: unknown) {
      setMsg({
        text: err instanceof Error ? err.message : 'Error creating request',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAIClassify() {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/house-owner/ai-classify-waste`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenStore.getToken()}`,
        },
        body: JSON.stringify({ description: aiInput }),
      });
      const data = await res.json();
      if (data.success) {
        setAiResult(data.data);
        setWasteType(data.data.wasteType);
      }
    } catch (e) {
      console.error('AI error', e);
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={['HOUSE_OWNER', 'MAYOR', 'AREA_HEAD']}>
      <div className="min-h-screen bg-slate-50">
        {/* Top Navbar */}
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white shadow-2xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white shadow-sm">
                WF
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Citizen Dashboard</h1>
                <p className="text-xs text-slate-500">Smart Waste Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  {user?.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column: House QR Code & AI Assistant */}
            <div className="space-y-6 lg:col-span-1">
              {/* House Info Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">My Registered House</h2>
                {houses.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {houses.map((h) => (
                      <div key={h.id} className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-emerald-800">{h.houseNo}</span>
                          <span className="text-xs text-slate-500">{h.area.name}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{h.address}</p>
                        <p className="text-[11px] text-slate-400">Holding: {h.holdingNo}</p>

                        {h.qrCode && (
                          <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                            <p className="mb-2 text-xs font-bold text-emerald-900">House Digital QR Code</p>
                            <img
                              src={h.qrCode.qrImage || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${h.qrCode.code}`}
                              alt="QR Code"
                              className="h-32 w-32 rounded-lg border border-white shadow-sm"
                            />
                            <code className="mt-2 rounded bg-white px-2 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                              {h.qrCode.code}
                            </code>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No registered house found.</p>
                )}
              </div>

              {/* AI Waste Classifier Card */}
              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 p-6 shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-indigo-600 px-2 py-1 text-xs font-bold text-white">AI</span>
                  <h2 className="text-base font-bold text-slate-900">Smart Waste Classifier</h2>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Type items (e.g. food peel, plastic bottles, batteries) for instant classification.
                </p>

                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="e.g., Plastic soda bottle, apple peel"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    onClick={handleAIClassify}
                    disabled={aiLoading || !aiInput.trim()}
                    className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {aiLoading ? 'Analyzing...' : 'Analyze with AI'}
                  </button>

                  {aiResult && (
                    <div className="mt-4 rounded-xl border border-indigo-200 bg-white p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Predicted Type:</span>
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-bold text-indigo-900">
                          {aiResult.wasteType}
                        </span>
                      </div>
                      <p className="text-slate-600">{aiResult.description}</p>
                      <div className="text-[11px] text-slate-500">
                        Confidence: {(aiResult.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: New Request Form & History */}
            <div className="space-y-6 lg:col-span-2">
              {/* Pickup Request Form */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">Schedule Waste Pickup</h2>
                <p className="text-xs text-slate-500">Request a collection by your local manual van driver.</p>

                {msg && (
                  <div
                    className={`mt-4 rounded-xl p-3 text-sm font-medium border ${
                      msg.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                )}

                <form onSubmit={handleCreateRequest} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Select House</label>
                    <select
                      value={selectedHouseId}
                      onChange={(e) => setSelectedHouseId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    >
                      {houses.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.houseNo} - {h.address}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Waste Type</label>
                      <select
                        value={wasteType}
                        onChange={(e) => setWasteType(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                      >
                        <option value="ORGANIC">ORGANIC (Kitchen / Food)</option>
                        <option value="INORGANIC">INORGANIC (General)</option>
                        <option value="RECYCLABLE">RECYCLABLE (Plastic / Paper / Can)</option>
                        <option value="HAZARDOUS">HAZARDOUS (E-waste / Glass)</option>
                        <option value="MIXED">MIXED (Unsegregated)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Estimated Weight: <span className="text-emerald-700 font-bold">{estimatedKg} kg</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="50"
                        value={estimatedKg}
                        onChange={(e) => setEstimatedKg(Number(e.target.value))}
                        className="w-full accent-emerald-600 mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Special Notes (Optional)</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Left near main door"
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !selectedHouseId}
                    className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {submitting ? 'Submitting Request...' : 'Submit Pickup Request'}
                  </button>
                </form>
              </div>

              {/* Pickup Requests History */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">Recent Pickup Requests</h2>

                {requests.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {requests.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">{r.wasteType}</span>
                            <span className="text-xs text-slate-500">~{r.estimatedKg} kg</span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Requested on: {new Date(r.createdAt).toLocaleString()}
                          </p>
                          {r.notes && <p className="text-xs text-slate-600">Note: {r.notes}</p>}
                        </div>

                        <div>
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                              r.status === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : r.status === 'IN_PROGRESS'
                                  ? 'bg-blue-100 text-blue-800'
                                  : r.status === 'ACCEPTED'
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {r.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">No pickup requests recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
