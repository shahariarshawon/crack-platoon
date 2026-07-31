'use client';

import React from 'react';

interface SectionHeadingProps {
  badge?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  title,
  subtitle,
  align = 'left',
  className = '',
}) => {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-3xl ${alignment} ${className}`}>
      {badge && (
        <span className="mb-3 inline-block rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold text-emerald-800 tracking-wide uppercase">
          {badge}
        </span>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 font-normal">
          {subtitle}
        </p>
      )}
    </div>
  );
};
