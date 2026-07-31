'use client';

import React from 'react';
import Link from 'next/link';

interface LogoProps {
  variant?: 'full' | 'compact';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  size = 'md',
  href = '/',
  className = '',
}) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  const logoContent = (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`relative flex ${iconSize} items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm ring-1 ring-emerald-500/20`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          {/* Recycling leaf flow icon */}
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" className="opacity-30 fill-emerald-400" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      </div>

      {variant === 'full' && (
        <div className="flex flex-col leading-none">
          <span className={`font-bold tracking-tight text-slate-900 ${textSize}`}>
            WasteFlow<span className="text-emerald-600 font-extrabold">BD</span>
          </span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Smart Waste Platform
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block transition hover:opacity-90">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
};
