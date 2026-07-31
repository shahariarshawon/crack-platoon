'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/Button';
import { LogIn, ArrowUp } from 'lucide-react';

export const FinalCTA: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="py-16 bg-gradient-to-r from-emerald-700 to-teal-800 text-white relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-2xl font-extrabold sm:text-3xl lg:text-4xl text-white tracking-tight">
          {t('finalCta.title')}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-emerald-100/90 max-w-xl mx-auto font-normal">
          {t('finalCta.subtitle')}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/login">
            <Button
              variant="primary"
              size="lg"
              className="bg-white text-emerald-800 hover:bg-emerald-50 border-white"
              leftIcon={<LogIn className="h-4 w-4" />}
            >
              {t('finalCta.loginBtn', 'Sign In to Portal')}
            </Button>
          </Link>

          <a href="#">
            <Button
              variant="outline"
              size="lg"
              className="border-emerald-300/40 text-white hover:bg-emerald-800/50"
              leftIcon={<ArrowUp className="h-4 w-4" />}
            >
              {t('finalCta.homeBtn', 'Back to Top')}
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};
