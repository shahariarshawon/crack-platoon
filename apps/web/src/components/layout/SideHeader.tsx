import Link from 'next/link';

import { APP_NAME } from '@/lib/constants';

export default function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-bold text-emerald-700">
          {APP_NAME}
        </Link>

        <Link
          href="/login"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Login
        </Link>
      </div>
    </header>
  );
}