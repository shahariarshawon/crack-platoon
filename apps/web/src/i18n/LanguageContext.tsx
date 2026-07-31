'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_LOCALE, LOCALE_COOKIE_KEY, type Locale } from './config';
import { en } from './dictionaries/en';
import { bn } from './dictionaries/bn';
import { translateEnumHelper, translateErrorHelper } from '@/lib/formatters/status-formatter';

const dictionaries = { en, bn };

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (path: string, fallback?: string) => string;
  translateEnum: (enumType: string, value: string) => string;
  translateError: (errorCode?: string | null) => string;
  isBangla: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (path: string, fallback?: string) => fallback || path,
  translateEnum: (_enumType: string, value: string) => value,
  translateError: (code) => code || 'An error occurred',
  isBangla: false,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Read from Cookie first for SSR consistency
    const cookieMatch = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE_KEY}=([^;]*)`));
    if (cookieMatch && (cookieMatch[1] === 'en' || cookieMatch[1] === 'bn')) {
      setLocaleState(cookieMatch[1] as Locale);
    } else {
      const savedLocale = localStorage.getItem(LOCALE_COOKIE_KEY);
      if (savedLocale === 'en' || savedLocale === 'bn') {
        setLocaleState(savedLocale);
      }
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    // Save to Cookie (Expires in 1 year)
    document.cookie = `${LOCALE_COOKIE_KEY}=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    localStorage.setItem(LOCALE_COOKIE_KEY, newLocale);
  };

  const t = (path: string, fallback?: string): string => {
    const dict = dictionaries[locale] || dictionaries.en;
    const keys = path.split('.');
    let current: any = dict;

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        // Fallback to English dictionary if key missing in Bangla
        let enCurrent: any = dictionaries.en;
        for (const enKey of keys) {
          if (enCurrent && typeof enCurrent === 'object' && enKey in enCurrent) {
            enCurrent = enCurrent[enKey];
          } else {
            return fallback || path;
          }
        }
        return typeof enCurrent === 'string' ? enCurrent : fallback || path;
      }
    }

    return typeof current === 'string' ? current : fallback || path;
  };

  const translateEnum = (enumType: string, value: string): string => {
    return translateEnumHelper(enumType, value, locale);
  };

  const translateError = (errorCode?: string | null): string => {
    return translateErrorHelper(errorCode, locale);
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t,
        translateEnum,
        translateError,
        isBangla: locale === 'bn',
      }}
    >
      <div className={locale === 'bn' ? 'font-bengali' : 'font-sans'}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
