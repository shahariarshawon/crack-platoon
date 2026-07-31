'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Sparkles, QrCode, Bike, Building2, Truck, AlertCircle, BarChart3, Gift, Compass, ShieldAlert } from 'lucide-react';

export const FeatureShowcase: React.FC = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: <Sparkles className="h-5 w-5 text-purple-600" />,
      title: t('featuresSection.aiScan'),
      desc: t('featuresSection.aiScanDesc'),
      accent: 'border-purple-200 bg-purple-50/20',
    },
    {
      icon: <QrCode className="h-5 w-5 text-emerald-600" />,
      title: t('featuresSection.qrCode'),
      desc: t('featuresSection.qrCodeDesc'),
      accent: 'border-emerald-200 bg-emerald-50/20',
    },
    {
      icon: <Bike className="h-5 w-5 text-teal-600" />,
      title: t('featuresSection.vanTracker'),
      desc: t('featuresSection.vanTrackerDesc'),
      accent: 'border-teal-200 bg-teal-50/20',
    },
    {
      icon: <Building2 className="h-5 w-5 text-amber-600" />,
      title: t('featuresSection.stsCapacity'),
      desc: t('featuresSection.stsCapacityDesc'),
      accent: 'border-amber-200 bg-amber-50/20',
    },
    {
      icon: <Truck className="h-5 w-5 text-blue-600" />,
      title: t('featuresSection.truckRec'),
      desc: t('featuresSection.truckRecDesc'),
      accent: 'border-blue-200 bg-blue-50/20',
    },
    {
      icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
      title: t('featuresSection.complaints'),
      desc: t('featuresSection.complaintsDesc'),
      accent: 'border-rose-200 bg-rose-50/20',
    },
    {
      icon: <BarChart3 className="h-5 w-5 text-emerald-600" />,
      title: t('featuresSection.analytics'),
      desc: t('featuresSection.analyticsDesc'),
      accent: 'border-emerald-200 bg-emerald-50/20',
    },
    {
      icon: <Gift className="h-5 w-5 text-emerald-600" />,
      title: 'Citizen Reward System',
      desc: 'Earn utility rebate points for waste separation validated during pedal-van pickups.',
      accent: 'border-emerald-200 bg-emerald-50/20',
    },
    {
      icon: <Compass className="h-5 w-5 text-teal-600" />,
      title: 'OpenStreetMap Live Routing',
      desc: 'Route optimization and collection progress maps across Dhaka ward boundaries.',
      accent: 'border-teal-200 bg-teal-50/20',
    },
    {
      icon: <ShieldAlert className="h-5 w-5 text-amber-600" />,
      title: 'Audit & Weight Discrepancies',
      desc: 'Automated discrepancy reporting if STS dispatch weight differs from Landfill scale intake.',
      accent: 'border-amber-200 bg-amber-50/20',
    },
  ];

  return (
    <section id="features" className="py-20 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Platform Features"
          title={t('featuresSection.title')}
          subtitle={t('featuresSection.subtitle')}
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item, idx) => (
            <Card key={idx} hoverable className={`p-6 border ${item.accent}`}>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-2xs border border-slate-200/80">
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">{item.title}</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">{item.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
