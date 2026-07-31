'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/features/auth/components/AuthProvider';
import { RoleBadge } from './RoleBadge';

interface UserProfileMenuProps {
  user: {
    name: string;
    email?: string;
    phone?: string;
    role: string;
    avatarUrl?: string | null;
    avatar?: string | null;
    areaName?: string;
    assignedAssetName?: string;
  };
}

export const UserProfileMenu: React.FC<UserProfileMenuProps> = ({ user }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const avatar = user.avatarUrl || user.avatar;

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-full border border-slate-200 bg-white p-1 pr-3 text-left transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        aria-label="User menu"
        aria-expanded={open}
      >
        {avatar ? (
          <img
            src={avatar}
            alt={user.name}
            className="h-8 w-8 rounded-full object-cover border border-slate-300"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">
            {getInitials(user.name || 'User')}
          </div>
        )}
        <div className="hidden text-left md:block">
          <p className="text-xs font-semibold text-slate-800 leading-tight">{user.name}</p>
          <p className="text-[10px] text-slate-500 leading-tight">{user.areaName || user.role}</p>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
          <div className="border-b border-slate-100 p-3">
            <p className="font-bold text-slate-900 text-sm">{user.name}</p>
            {user.phone && <p className="text-xs text-slate-500">{user.phone}</p>}
            <div className="mt-2">
              <RoleBadge role={user.role as any} />
            </div>
            {user.assignedAssetName && (
              <p className="mt-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 rounded px-2 py-0.5 inline-block">
                Asset: {user.assignedAssetName}
              </p>
            )}
          </div>

          <div className="py-1">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <UserIcon className="h-4 w-4 text-slate-500" />
              <span>Profile Details</span>
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Settings</span>
            </Link>
          </div>

          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4 text-rose-600" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
