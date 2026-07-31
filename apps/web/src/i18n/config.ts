export type Locale = 'en' | 'bn';

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_COOKIE_KEY = 'wasteflow_locale';

export const LOCALES: { code: Locale; label: string; nativeLabel: string; flag: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'bn', label: 'Bangla', nativeLabel: 'বাংলা', flag: '🇧🇩' },
];
