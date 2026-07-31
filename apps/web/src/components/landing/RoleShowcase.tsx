'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Home, Bike, Building2, Mountain, Users, Crown, CheckCircle2, ArrowRight } from 'lucide-react';

export const RoleShowcase: React.FC = () => {
  const { t } = useLanguage();
  const [activeRole, setActiveRole] = useState<'HOUSE_OWNER' | 'VAN_DRIVER' | 'STS_MANAGER' | 'LANDFILL_MANAGER' | 'AREA_HEAD' | 'MAYOR'>('HOUSE_OWNER');

  const roles = [
    {
      key: 'HOUSE_OWNER' as const,
      icon: <Home className="h-5 w-5" />,
      title: t('rolesSection.houseOwnerTitle'),
      desc: t('rolesSection.houseOwnerDesc'),
      capabilities: [
        'One-tap waste pickup request (Organic & Recyclable)',
        'AI camera scan for waste classification',
        'Reward points accumulation & utility rebate tracking',
        'Unique household QR code generation for driver verification',
        'Direct citizen complaint submission & resolution tracking',
      ],
    },
    {
      key: 'VAN_DRIVER' as const,
      icon: <Bike className="h-5 w-5" />,
      title: t('rolesSection.vanDriverTitle'),
      desc: t('rolesSection.vanDriverDesc'),
      capabilities: [
        'Mobile-friendly route list & pending pickup tasks',
        'Household QR scanner with GPS verification',
        'Current load weight meter (max 500kg load limit)',
        'STS unloading & trip completion records',
        'Zero fuel tracking (manual pedal-van operational policy)',
      ],
    },
    {
      key: 'STS_MANAGER' as const,
      icon: <Building2 className="h-5 w-5" />,
      title: t('rolesSection.stsManagerTitle'),
      desc: t('rolesSection.stsManagerDesc'),
      capabilities: [
        'Real-time STS capacity meter (50-ton capacity)',
        'Incoming pedal-van load verification & record entry',
        'Automated overflow warning triggers at 85% fullness',
        'Motorized dump truck dispatch requests to central landfill',
        'Discrepancy logs between van deposits and station totals',
      ],
    },
    {
      key: 'LANDFILL_MANAGER' as const,
      icon: <Mountain className="h-5 w-5" />,
      title: t('rolesSection.landfillManagerTitle'),
      desc: t('rolesSection.landfillManagerDesc'),
      capabilities: [
        'Heavy motorized dump truck receiving queue (10–30 ton trucks)',
        'Weighbridge scale entry (gross weight vs net waste)',
        'Advisory truck recommendation engine inspection',
        'Automated weight mismatch discrepancy alert trigger',
        'Sanitary landfill capacity monitoring & history log',
      ],
    },
    {
      key: 'AREA_HEAD' as const,
      icon: <Users className="h-5 w-5" />,
      title: t('rolesSection.areaHeadTitle'),
      desc: t('rolesSection.areaHeadDesc'),
      capabilities: [
        'Ward-level operational health dashboard & coverage %',
        'Pedal-van fleet activity & driver performance tracking',
        'Citizen complaint escalation & inspector assignment',
        'Household separation compliance metrics by sector',
        'Delayed pickup alerts & bottleneck mitigation',
      ],
    },
    {
      key: 'MAYOR' as const,
      icon: <Crown className="h-5 w-5" />,
      title: t('rolesSection.mayorTitle'),
      desc: t('rolesSection.mayorDesc'),
      capabilities: [
        'City-wide executive operational command overview',
        'Real-time STS fullness map across all municipal wards',
        'City total waste collected vs transferred vs landfilled (Tons)',
        'Citizen reward program participation analytics',
        'High-level audit log of system operations',
      ],
    },
  ];

  const current = roles.find((r) => r.key === activeRole) || roles[0];

  return (
    <section id="roles" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="System Portals"
          title={t('rolesSection.title')}
          subtitle={t('rolesSection.subtitle')}
        />

        {/* Role Selection Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {roles.map((role) => (
            <button
              key={role.key}
              type="button"
              onClick={() => setActiveRole(role.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeRole === role.key
                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/30'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {role.icon}
              <span>{role.title.split('(')[0].trim()}</span>
            </button>
          ))}
        </div>

        {/* Active Role Preview Card */}
        <div className="mt-8">
          <Card className="p-8 border-emerald-200 bg-gradient-to-br from-white via-emerald-50/20 to-white">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
                    {current.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{current.title}</h3>
                    <p className="text-xs text-emerald-800 font-semibold">{current.desc}</p>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Key Role Capabilities:
                  </p>
                  {current.capabilities.map((cap, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium">{cap}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <Link href="/login">
                    <Button variant="primary" leftIcon={<ArrowRight className="h-4 w-4" />}>
                      Access {current.title.split('(')[0].trim()} Portal
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      LIVE PORTAL PREVIEW
                    </span>
                    <span className="rounded-full bg-emerald-950 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                      ROLE: {current.key}
                    </span>
                  </div>

                  <div className="space-y-3 font-mono text-xs text-slate-300">
                    <div className="rounded-lg bg-slate-800 p-3 border border-slate-700">
                      <span className="text-emerald-400">STATUS:</span> ACTIVE OPERATIONAL SESSION
                    </div>
                    <div className="rounded-lg bg-slate-800 p-3 border border-slate-700">
                      <span className="text-teal-400">AUTHORIZATION:</span> JWT SECURE AUTHENTICATED
                    </div>
                    <div className="rounded-lg bg-slate-800 p-3 border border-slate-700">
                      <span className="text-amber-400">REALTIME SYNC:</span> SOCKET.IO CONNECTED
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

      </div>
    </section>
  );
};
