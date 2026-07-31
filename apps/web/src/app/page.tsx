import Link from 'next/link';

import SiteHeader from '@/components/layout/SideHeader';
import { WASTE_FLOW } from '@/lib/constant';

const features = [
  'AI waste type detection',
  'QR-verified house pickup',
  'Reward points for waste separation',
  'Manual van capacity tracking',
  'STS capacity monitoring',
  'Smart truck recommendation',
  'Complaint management',
  'City-wide analytics',
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-4 font-semibold text-emerald-700">
              Smart and accountable waste collection
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Track every waste pickup from house to landfill.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              A location-aware waste management platform using AI, QR
              verification, manual vans, reward points and operational
              analytics.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/login"
                className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Open Dashboard
              </Link>

              <a
                href="#waste-flow"
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                View System Flow
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-8">
            <h2 className="text-xl font-bold">Core System</h2>

            <div className="mt-6 space-y-3">
              {WASTE_FLOW.map((item: string, index: number) => (
                <div key={item}>
                  <div className="rounded-lg border border-emerald-200 bg-white px-4 py-3 text-center font-semibold">
                    {item}
                  </div>

                  {index < WASTE_FLOW.length - 1 && (
                    <div className="py-1 text-center text-emerald-700">↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="waste-flow"
          className="border-y border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-3xl font-bold">Main Features</h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <article
                  key={feature}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <p className="font-medium text-slate-800">{feature}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-8 text-center text-sm text-slate-500">
        Smart Waste Management System
      </footer>
    </div>
  );
}