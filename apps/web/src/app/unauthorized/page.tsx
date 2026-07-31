import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Unauthorized',
};

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-red-600">
          Access denied
        </p>

        <h1 className="mt-3 text-4xl font-bold">
          You cannot access this dashboard.
        </h1>

        <p className="mt-4 text-slate-600">
          Your account does not have permission to open the requested page.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold"
          >
            Go Home
          </Link>

          <Link
            href="/login"
            className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white"
          >
            Login Again
          </Link>
        </div>
      </div>
    </main>
  );
}