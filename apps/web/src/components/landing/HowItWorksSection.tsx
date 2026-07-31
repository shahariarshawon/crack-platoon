'use client';

import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Sparkles, Send, QrCode, Building2, Truck } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const { t } = useLanguage();

  const steps = [
    {
      icon: <Sparkles className="h-6 w-6 text-emerald-600" />,
      title: t('howItWorks.step1Title'),
      desc: t('howItWorks.step1Desc'),
      stepNum: '01',
    },
    {
      icon: <Send className="h-6 w-6 text-teal-600" />,
      title: t('howItWorks.step2Title'),
      desc: t('howItWorks.step2Desc'),
      stepNum: '02',
    },
    {
      icon: <QrCode className="h-6 w-6 text-emerald-600" />,
      title: t('howItWorks.step3Title'),
      desc: t('howItWorks.step3Desc'),
      stepNum: '03',
    },
    {
      icon: <Building2 className="h-6 w-6 text-amber-600" />,
      title: t('howItWorks.step4Title'),
      desc: t('howItWorks.step4Desc'),
      stepNum: '04',
    },
    {
      icon: <Truck className="h-6 w-6 text-blue-600" />,
      title: t('howItWorks.step5Title'),
      desc: t('howItWorks.step5Desc'),
      stepNum: '05',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Operational Flow"
          title={t('howItWorks.title')}
          subtitle={t('howItWorks.subtitle')}
          align="center"
        />

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 relative">
          {steps.map((step, idx) => (
            <Card key={idx} hoverable className="relative flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-100 shadow-2xs">
                    {step.icon}
                  </div>
                  <span className="text-2xl font-black text-slate-200 font-mono">{step.stepNum}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{step.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">{step.desc}</p>
              </div>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-emerald-400 font-bold text-sm">
                  →
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
