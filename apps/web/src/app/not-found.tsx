import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <p className="text-7xl font-bold text-emerald-600">404</p>

        <h1 className="mt-4 text-3xl font-bold">Page not found</h1>

        <p className="mt-3 text-slate-600">
          The page you are looking for does not exist or has been moved.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}