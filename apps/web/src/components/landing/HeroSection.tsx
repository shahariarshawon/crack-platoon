'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/Button';
import { ArrowRight, ShieldCheck, Home, Bike, Building2, Truck, Mountain } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24 bg-gradient-to-b from-emerald-50/60 via-slate-50 to-white border-b border-slate-200/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          
          {/* Left Column: Text & CTA */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-100/70 px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.15]">
              {t('hero.title')}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl">
              {t('hero.subtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/login">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {t('hero.ctaPrimary', 'Get Started')}
                </Button>
              </Link>

              <a href="#how-it-works">
                <Button variant="outline" size="lg">
                  {t('hero.ctaSecondary', 'See How It Works')}
                </Button>
              </a>
            </div>

            <p className="mt-6 text-xs font-semibold text-slate-500 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t('hero.trustNote')}</span>
            </p>
          </div>

          {/* Right Column: Visual Workflow Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-xl ring-1 ring-slate-900/5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                  System Flow Architecture
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-2xs">
                    <Home className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">1. House / Citizen</p>
                    <p className="text-[11px] text-slate-500">Source separation & unique QR scan</p>
                  </div>
                </div>

                <div className="flex justify-center text-emerald-600 font-bold text-xs">↓</div>

                <div className="flex items-center gap-3 rounded-xl border border-teal-100 bg-teal-50/50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white shadow-2xs">
                    <Bike className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">2. Manual Pedal Van</p>
                    <p className="text-[11px] text-slate-500">Micro-collection (zero fuel tracking)</p>
                  </div>
                </div>

                <div className="flex justify-center text-emerald-600 font-bold text-xs">↓</div>

                <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white shadow-2xs">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">3. Secondary Transfer Station</p>
                    <p className="text-[11px] text-slate-500">Live capacity & overflow monitoring</p>
                  </div>
                </div>

                <div className="flex justify-center text-emerald-600 font-bold text-xs">↓</div>

                <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-2xs">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">4. Motorized Dump Truck</p>
                    <p className="text-[11px] text-slate-500">Bulk transport (fuel & trip tracking)</p>
                  </div>
                </div>

                <div className="flex justify-center text-emerald-600 font-bold text-xs">↓</div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-white shadow-2xs">
                    <Mountain className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">5. Central Sanitary Landfill</p>
                    <p className="text-[11px] text-slate-500">Scale weighbridge & final disposal</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
