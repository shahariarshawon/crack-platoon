'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { useLanguage } from '@/i18n/LanguageContext';

interface ErrorStateProps {
  title?: string;
  message?: string;
  errorCode?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  errorCode,
  onRetry,
  className = '',
}) => {
  const { t, translateError } = useLanguage();
  const displayTitle = title || t('ui.errorOccurred', 'An Error Occurred');
  const displayMessage = message || translateError(errorCode);

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/40 p-6 text-center ${className}`}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-700">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h4 className="text-sm font-bold text-rose-900">{displayTitle}</h4>
      <p className="mt-1 max-w-md text-xs text-rose-700 leading-relaxed">{displayMessage}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="mt-4 border-rose-200 text-rose-800 hover:bg-rose-100"
        >
          {t('ui.retry', 'Retry')}
        </Button>
      )}
    </div>
  );
};
