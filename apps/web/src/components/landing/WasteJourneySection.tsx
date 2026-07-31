'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Home, Bike, Building2, Truck, Mountain } from 'lucide-react';

export const WasteJourneySection: React.FC = () => {
  const { t } = useLanguage();

  const journeySteps = [
    {
      icon: <Home className="h-6 w-6 text-white" />,
      title: t('journeySection.house'),
      sub: t('journeySection.houseSub'),
      color: 'bg-emerald-600',
    },
    {
      icon: <Bike className="h-6 w-6 text-white" />,
      title: t('journeySection.van'),
      sub: t('journeySection.vanSub'),
      color: 'bg-teal-600',
    },
    {
      icon: <Building2 className="h-6 w-6 text-white" />,
      title: t('journeySection.sts'),
      sub: t('journeySection.stsSub'),
      color: 'bg-amber-600',
    },
    {
      icon: <Truck className="h-6 w-6 text-white" />,
      title: t('journeySection.truck'),
      sub: t('journeySection.truckSub'),
      color: 'bg-blue-600',
    },
    {
      icon: <Mountain className="h-6 w-6 text-white" />,
      title: t('journeySection.landfill'),
      sub: t('journeySection.landfillSub'),
      color: 'bg-slate-800',
    },
  ];

  return (
    <section id="journey" className="py-20 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="End-to-End Tracking"
          title={t('journeySection.title')}
          subtitle={t('journeySection.subtitle')}
          align="center"
        />

        <div className="mt-16">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 relative">
            {journeySteps.map((step, idx) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center text-center p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white transition w-full lg:w-48 shadow-2xs">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-md ${step.color} mb-3`}>
                    {step.icon}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                  <p className="mt-1 text-[11px] text-slate-500 font-medium">{step.sub}</p>
                </div>

                {idx < journeySteps.length - 1 && (
                  <div className="text-emerald-500 font-bold text-lg rotate-90 lg:rotate-0 my-2 lg:my-0">
                    ➔
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
