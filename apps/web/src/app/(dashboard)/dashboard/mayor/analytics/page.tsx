import React from 'react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { SectionCard } from '@/components/dashboard/SectionCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { BarChart3, Fuel, ShieldCheck } from 'lucide-react';

export default function MayorAnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="City-Wide Analytics & Metrics"
        description="Performance analytics across pedal van primary collection and motorized truck transport."
        breadcrumb="Mayor / Analytics"
      />

      {/* Manual Van Analytics (NO FUEL!) */}
      <SectionCard
        title="Manual Pedal Van Operational Analytics"
        description="Non-motorized primary waste collection metrics across wards (No fuel usage)"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <StatCard label="Trip Completion Rate" value="98.2%" icon={ShieldCheck} />
          <StatCard label="Load Utilization" value="84.5%" icon={BarChart3} />
          <StatCard label="Total Travel Distance" value="482 km" icon={NavigationIcon} />
          <StatCard label="Avg Pickup Waiting Time" value="28 mins" icon={ClockIcon} />
        </div>
      </SectionCard>

      {/* Truck Analytics (HAS FUEL!) */}
      <SectionCard
        title="Motorized Heavy Truck Transport Analytics"
        description="Motorized secondary transport metrics from STS to Central Landfill (Fuel monitoring enabled)"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <StatCard label="Fleet Utilization" value="92.0%" icon={BarChart3} />
          <StatCard label="Avg Driving Hours" value="5.2 hrs/day" icon={ClockIcon} />
          <StatCard label="Total Fuel Usage" value="840 Liters" icon={Fuel} trend="18 Trucks" />
          <StatCard label="STS to Landfill Trip Time" value="42 mins" icon={ClockIcon} />
        </div>
      </SectionCard>
    </div>
  );
}

function NavigationIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
