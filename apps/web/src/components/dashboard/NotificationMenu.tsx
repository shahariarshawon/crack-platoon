'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { NotificationItem } from '@/features/dashboard/types/dashboard.types';
import { Bell, Check } from 'lucide-react';

interface NotificationMenuProps {
  notifications: NotificationItem[];
}

export const NotificationMenu: React.FC<NotificationMenuProps> = ({ notifications }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>(notifications);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(notifications);
  }, [notifications]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    // TODO: Connect to backend Express endpoint PATCH /api/v1/notifications/read-all
    setItems(items.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-50 sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Check className="h-3 w-3" /> Mark all read
              </button>
            )}
          </div>

          <div className="mt-2 max-h-80 overflow-y-auto divide-y divide-slate-100">
            {items.length > 0 ? (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`p-2.5 transition rounded-lg text-xs ${
                    n.isRead ? 'bg-white' : 'bg-emerald-50/50 font-medium'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{n.title}</span>
                    <span className="text-[10px] text-slate-400">{n.createdAt}</span>
                  </div>
                  <p className="mt-1 text-slate-600 leading-snug">{n.message}</p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">No notifications available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
