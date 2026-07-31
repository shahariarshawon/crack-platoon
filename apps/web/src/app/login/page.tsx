import type { Metadata } from 'next';
import Link from 'next/link';

import LoginForm from '@/features/auth/components/LoginForm';

export const metadata: Metadata = {
  title: 'Login',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← Back to home
        </Link>

        <h1 className="mt-6 text-3xl font-bold">Welcome back</h1>

        <p className="mt-2 text-slate-600">
          Sign in to access your waste management dashboard.
        </p>

        <LoginForm />
      </div>
    </main>
  );
}