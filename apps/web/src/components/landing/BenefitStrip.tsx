'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Card } from '@/components/ui/Card';
import { QrCode, Sparkles, Activity, Truck, Gift } from 'lucide-react';

export const BenefitStrip: React.FC = () => {
  const { t } = useLanguage();

  const benefits = [
    {
      icon: <QrCode className="h-5 w-5 text-emerald-600" />,
      title: t('benefits.verifiedPickup'),
      desc: t('benefits.verifiedPickupDesc'),
    },
    {
      icon: <Sparkles className="h-5 w-5 text-purple-600" />,
      title: t('benefits.aiScanner'),
      desc: t('benefits.aiScannerDesc'),
    },
    {
      icon: <Activity className="h-5 w-5 text-amber-600" />,
      title: t('benefits.stsTracking'),
      desc: t('benefits.stsTrackingDesc'),
    },
    {
      icon: <Truck className="h-5 w-5 text-blue-600" />,
      title: t('benefits.smartDispatch'),
      desc: t('benefits.smartDispatchDesc'),
    },
    {
      icon: <Gift className="h-5 w-5 text-emerald-600" />,
      title: t('benefits.citizenRewards'),
      desc: t('benefits.citizenRewardsDesc'),
    },
  ];

  return (
    <section className="py-12 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {benefits.map((item, idx) => (
            <Card key={idx} hoverable className="flex flex-col justify-between">
              <div>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 border border-slate-100">
                  {item.icon}
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{item.title}</h4>
                <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
