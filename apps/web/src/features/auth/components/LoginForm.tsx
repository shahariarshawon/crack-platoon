'use client';

import { FormEvent, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Mayor (Admin)', identifier: 'mayor@smartwaste.gov.bd', role: 'MAYOR' },
  { label: 'Area Head', identifier: 'areahead.ward1@smartwaste.gov.bd', role: 'AREA_HEAD' },
  { label: 'STS Manager', identifier: 'sts.manager1@smartwaste.gov.bd', role: 'STS_MANAGER' },
  { label: 'Landfill Manager', identifier: 'landfill.manager1@smartwaste.gov.bd', role: 'LANDFILL_MANAGER' },
  { label: 'Van Driver', identifier: 'vandriver1@smartwaste.gov.bd', role: 'VAN_DRIVER' },
  { label: 'Truck Driver', identifier: 'truckdriver1@smartwaste.gov.bd', role: 'TRUCK_DRIVER' },
  { label: 'House Owner (Citizen)', identifier: 'citizen1@smartwaste.gov.bd', role: 'HOUSE_OWNER' },
];

export default function LoginForm() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(identifier, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoSelect(email: string) {
    setIdentifier(email);
    setPassword('password123');
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label
            htmlFor="identifier"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Email or Phone Number
          </label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="01XXXXXXXXX or email@domain.com"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800 border border-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      {/* Demo Account Fillers */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-800">
          Demo Login Accounts (Click to autofill)
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.identifier}
              type="button"
              onClick={() => handleDemoSelect(acc.identifier)}
              className="flex items-center justify-between rounded-lg border border-emerald-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 shadow-2xs transition hover:border-emerald-500 hover:bg-emerald-50"
            >
              <span>{acc.label}</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                {acc.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}