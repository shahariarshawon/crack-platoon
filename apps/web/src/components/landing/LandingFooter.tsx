'use client';

import React from 'react';
import { Logo } from '@/components/common/Logo';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';

export const LandingFooter: React.FC = () => {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <Logo size="md" className="[&_span]:text-white" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {t('footer.summary')}
            </p>
            <div className="pt-2">
              <LanguageSwitcher variant="compact" />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <h4 className="font-bold text-white uppercase tracking-wider mb-3">Navigation</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#how-it-works" className="hover:text-emerald-400 transition">How It Works</a></li>
                <li><a href="#features" className="hover:text-emerald-400 transition">Features</a></li>
                <li><a href="#roles" className="hover:text-emerald-400 transition">User Roles</a></li>
                <li><a href="#journey" className="hover:text-emerald-400 transition">Waste Journey</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase tracking-wider mb-3">Portals</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="/login" className="hover:text-emerald-400 transition">Citizen Portal</a></li>
                <li><a href="/login" className="hover:text-emerald-400 transition">Van Driver Portal</a></li>
                <li><a href="/login" className="hover:text-emerald-400 transition">STS Manager Portal</a></li>
                <li><a href="/login" className="hover:text-emerald-400 transition">Landfill Manager Portal</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase tracking-wider mb-3">Compliance</h4>
              <ul className="space-y-2 text-slate-400">
                <li><span className="cursor-not-allowed opacity-60">Privacy Policy (Upcoming)</span></li>
                <li><span className="cursor-not-allowed opacity-60">Terms of Service (Upcoming)</span></li>
                <li className="pt-2 text-[11px] text-slate-500 font-mono">
                  {t('footer.osmAttribution')}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          © {year} WasteFlowBD. {t('footer.rights')} Built for Dhaka & Bangladesh Municipalities.
        </div>
      </div>
    </footer>
  );
};
