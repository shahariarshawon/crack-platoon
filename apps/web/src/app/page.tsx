import type { Metadata } from 'next';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { BenefitStrip } from '@/components/landing/BenefitStrip';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { FeatureShowcase } from '@/components/landing/FeatureShowcase';
import { RoleShowcase } from '@/components/landing/RoleShowcase';
import { WasteJourneySection } from '@/components/landing/WasteJourneySection';
import { SustainabilitySection } from '@/components/landing/SustainabilitySection';
import { FAQSection } from '@/components/landing/FAQSection';
import { FinalCTA } from '@/components/landing/FinalCTA';
import { LandingFooter } from '@/components/landing/LandingFooter';

export const metadata: Metadata = {
  title: 'WasteFlowBD - Smart Waste Management System Bangladesh',
  description:
    'Smarter waste collection for cleaner cities in Bangladesh. Tracking household waste via QR, manual pedal vans, STS capacity monitoring, and landfill transport.',
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
      <LandingNavbar />
      <main>
        <HeroSection />
        <BenefitStrip />
        <HowItWorksSection />
        <FeatureShowcase />
        <RoleShowcase />
        <WasteJourneySection />
        <SustainabilitySection />
        <FAQSection />
        <FinalCTA />
      </main>
      <LandingFooter />
    </div>
  );
}