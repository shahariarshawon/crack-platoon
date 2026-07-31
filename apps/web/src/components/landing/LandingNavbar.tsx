'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/Button';
import { Menu, X, LogIn } from 'lucide-react';

export const LandingNavbar: React.FC = () => {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#how-it-works', label: t('nav.howItWorks', 'How It Works') },
    { href: '#features', label: t('nav.features', 'Features') },
    { href: '#roles', label: t('nav.roles', 'Roles') },
    { href: '#journey', label: t('nav.journey', 'Waste Journey') },
    { href: '#impact', label: t('nav.sustainability', 'Impact') },
    { href: '#faq', label: t('nav.faq', 'FAQ') },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs py-3'
          : 'bg-slate-50/80 backdrop-blur-xs py-4 border-b border-slate-200/50'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo size="md" />

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-slate-700 transition hover:text-emerald-600"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA & Language Switcher */}
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher variant="pill" />
          <Link href="/login">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<LogIn className="h-3.5 w-3.5" />}
            >
              {t('nav.login', 'Login')}
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button & Language Switcher */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher variant="compact" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-6 shadow-xl lg:hidden animate-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-800 py-1 border-b border-slate-100"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth variant="primary" leftIcon={<LogIn className="h-4 w-4" />}>
                  {t('nav.login', 'Login')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
