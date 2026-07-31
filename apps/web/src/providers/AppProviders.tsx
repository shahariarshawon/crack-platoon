'use client';

import { Toaster } from 'sonner';

import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { QueryProvider } from './QueryProvider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <Toaster position="top-right" richColors closeButton />
        {children}
      </AuthProvider>
    </QueryProvider>
  );
}
