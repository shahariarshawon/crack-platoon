'use client';

import { Toaster } from 'sonner';
import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { QueryProvider } from './QueryProvider';
import { SocketProvider } from '@/context/SocketContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <SocketProvider>
          <Toaster position="top-right" richColors closeButton />
          {children}
        </SocketProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
