import type { Metadata } from 'next';
import Link from 'next/link';
import LoginForm from '@/features/auth/components/LoginForm';
import { Logo } from '@/components/common/Logo';
import { ShieldCheck, CheckCircle2, ArrowLeft, Building2, Bike, Truck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Login - WasteFlowBD',
  description: 'Sign in to access your role-specific waste management portal.',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50/40 via-slate-50 to-teal-50/30 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-white">
        
        {/* Left Side: Visual Product Benefit Panel (Hidden on small mobile if tight, visible on desktop/tablet) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <Logo size="lg" className="[&_span]:text-white" />

            <div className="pt-4">
              <span className="inline-block rounded-full bg-emerald-700/60 px-3 py-1 text-xs font-bold text-emerald-200 uppercase tracking-wider">
                Smart Municipal Portal
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                Accountable Waste Management
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                Connect seamlessly with Dhaka North City Corporation collection operations from household QR scan to sanitary landfill.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-emerald-700/40 text-xs">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Verified House Pickups & AI Waste Classification</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                <span>Manual Pedal Vans (Zero Fuel Overhead)</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />
                <span>STS Station Capacity Alerts & Smart Truck Dispatching</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-emerald-700/30 text-[11px] text-emerald-200/70 font-mono flex items-center justify-between">
            <span>System Version 2.0</span>
            <span>© WasteFlowBD</span>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
            </div>

            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Welcome Back
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                Sign in with your registered phone number or email to access your portal.
              </p>
            </div>

            <LoginForm />
          </div>

          <div className="mt-8 text-center text-xs text-slate-500">
            Smart Waste Management System • Bangladesh
          </div>
        </div>

      </div>
    </main>
  );
}