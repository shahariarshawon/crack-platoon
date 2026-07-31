'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@smart-waste/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from './AuthProvider';
import { useLanguage } from '@/i18n/LanguageContext';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Lock, User, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'Mayor (Admin)', identifier: 'mayor@smartwaste.gov.bd', role: 'MAYOR' },
  { label: 'Area Head', identifier: 'areahead.ward1@smartwaste.gov.bd', role: 'AREA_HEAD' },
  { label: 'STS Manager', identifier: 'sts.manager1@smartwaste.gov.bd', role: 'STS_MANAGER' },
  { label: 'Landfill Manager', identifier: 'landfill.manager1@smartwaste.gov.bd', role: 'LANDFILL_MANAGER' },
  { label: 'Van Driver', identifier: 'vandriver1@smartwaste.gov.bd', role: 'VAN_DRIVER' },
  { label: 'House Owner (Citizen)', identifier: 'citizen1@smartwaste.gov.bd', role: 'HOUSE_OWNER' },
];

export default function LoginForm() {
  const { login } = useAuth();
  const { t, translateError } = useLanguage();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  async function onSubmit(data: LoginInput) {
    setError('');
    setSubmitting(true);

    try {
      await login(data);
    } catch (err: any) {
      // Map API error code to localized message
      const code = err?.response?.data?.error?.code || err?.message || 'INVALID_CREDENTIALS';
      setError(translateError(code));
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoSelect(email: string) {
    setValue('identifier', email, { shouldValidate: true });
    setValue('password', 'password123', { shouldValidate: true });
    setError('');
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl ring-1 ring-slate-900/5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t('loginPage.secureNote', '256-Bit Encrypted Session')}
            </span>
          </div>
          <LanguageSwitcher variant="compact" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('loginPage.identifierLabel', 'Email or Phone Number')}
            required
            leftIcon={<User className="h-4 w-4" />}
            placeholder={t('loginPage.identifierPlaceholder', '01700000000 or user@smartwaste.gov.bd')}
            error={errors.identifier?.message}
            {...register('identifier')}
          />

          <Input
            label={t('loginPage.passwordLabel', 'Password')}
            required
            type={showPassword ? 'text' : 'password'}
            leftIcon={<Lock className="h-4 w-4" />}
            placeholder={t('loginPage.passwordPlaceholder', 'Enter your password')}
            error={errors.password?.message}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 hover:text-slate-600 focus:outline-none"
                title={showPassword ? t('loginPage.hidePassword') : t('loginPage.showPassword')}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            {...register('password')}
          />

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs text-rose-800 border border-rose-200 animate-in fade-in-50">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            variant="primary"
            size="lg"
            isLoading={submitting}
            className="mt-2"
          >
            {submitting ? t('loginPage.submittingBtn', 'Signing in...') : t('loginPage.submitBtn', 'Sign In')}
          </Button>
        </form>
      </div>

      {/* Quick Demo Fillers */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:p-5">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-emerald-900">
          {t('loginPage.demoHeader', 'Quick Demo Login Accounts (Click to autofill)')}
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.identifier}
              type="button"
              onClick={() => handleDemoSelect(acc.identifier)}
              className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-white px-3 py-2.5 text-left text-xs font-medium text-slate-800 shadow-2xs transition hover:border-emerald-500 hover:bg-emerald-50 active:scale-[0.99]"
            >
              <span className="font-semibold text-slate-900 truncate mr-1">{acc.label}</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                {acc.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}