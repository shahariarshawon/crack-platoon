'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Leaf, Award, FileCheck2 } from 'lucide-react';

export const SustainabilitySection: React.FC = () => {
  const { t } = useLanguage();

  const impacts = [
    {
      icon: <Leaf className="h-6 w-6 text-emerald-600" />,
      title: t('sustainability.cleanerStreets'),
      desc: t('sustainability.cleanerStreetsDesc'),
    },
    {
      icon: <Award className="h-6 w-6 text-amber-600" />,
      title: t('sustainability.rewardIncentive'),
      desc: t('sustainability.rewardIncentiveDesc'),
    },
    {
      icon: <FileCheck2 className="h-6 w-6 text-teal-600" />,
      title: t('sustainability.transparency'),
      desc: t('sustainability.transparencyDesc'),
    },
  ];

  return (
    <section id="impact" className="py-20 bg-emerald-950 text-white relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          <span className="mb-3 inline-block rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-bold text-emerald-300 tracking-wide uppercase">
            Civic Sustainability
          </span>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl text-white">
            {t('sustainability.title')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-emerald-200/80 font-normal">
            {t('sustainability.subtitle')}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {impacts.map((item, idx) => (
            <Card key={idx} className="bg-emerald-900/60 border-emerald-800/80 p-6 text-white backdrop-blur-xs">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950 border border-emerald-800">
                {item.icon}
              </div>
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-xs text-emerald-200/80 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
