import type { Metadata } from 'next';
import { Inter, Noto_Sans_Bengali } from 'next/font/google';

import { AppProviders } from '@/providers/AppProviders';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { APP_NAME } from '@/lib/constant';

import './global.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-bengali',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} - Smart Waste Management BD`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    'An AI-assisted, QR-verified and accountable waste management platform for Dhaka and cities across Bangladesh.',
  icons: {
    icon: '/favicon.ico',
  },
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSansBengali.variable}`}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
        <LanguageProvider>
          <AppProviders>{children}</AppProviders>
        </LanguageProvider>
      </body>
    </html>
  );
}