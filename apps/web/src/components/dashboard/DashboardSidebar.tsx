'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DASHBOARD_NAVIGATION } from '@/config/dashboard-navigation';
import type { CurrentUser } from '@/types/auth';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { RoleBadge } from './RoleBadge';
import { useAuth } from '@/features/auth/components/AuthProvider';
import { useLanguage } from '@/i18n/LanguageContext';
import { Logo } from '@/components/common/Logo';

interface DashboardSidebarProps {
  user: CurrentUser;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ user }) => {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navItems = DASHBOARD_NAVIGATION[user.role] || [];

  return (
    <aside
      className={`hidden lg:flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      } sticky top-0 h-screen z-20 shadow-2xs`}
    >
      {/* Brand logo header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        {!collapsed ? (
          <Logo size="md" href="/dashboard" />
        ) : (
          <Logo variant="compact" size="sm" href="/dashboard" />
        )}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Current user role info card */}
      {!collapsed && (
        <div className="mx-3 mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 shadow-2xs">
          <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
          <div className="mt-1.5">
            <RoleBadge role={user.role} />
          </div>
          {user.assignedAssetName && (
            <p className="mt-1.5 text-[10px] font-semibold text-emerald-800 bg-emerald-100/70 rounded-lg px-2 py-0.5 truncate border border-emerald-200">
              {user.assignedAssetName}
            </p>
          )}
        </div>
      )}

      {/* Nav items list */}
      <nav className="mt-4 flex-1 space-y-1.5 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;

          const isOverviewRoute =
            item.href === '/dashboard/house-owner' ||
            item.href === '/dashboard/van-driver' ||
            item.href === '/dashboard/sts-manager' ||
            item.href === '/dashboard/landfill-manager' ||
            item.href === '/dashboard/area-head' ||
            item.href === '/dashboard/mayor';

          const isActive = isOverviewRoute
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              } ${collapsed ? 'justify-center px-0 min-h-[44px]' : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer logout button */}
      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={() => logout()}
          title={collapsed ? t('dashboard.signOut', 'Sign Out') : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition min-h-[44px] ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{t('dashboard.signOut', 'Sign Out')}</span>}
        </button>
      </div>
    </aside>
  );
};
