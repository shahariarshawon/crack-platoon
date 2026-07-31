'use client';

import React from 'react';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';

export function ConnectionStatusBadge({ className = '' }: { className?: string }) {
  const { connectionState, reconnect } = useRealtimeStatus();

  if (connectionState === 'CONNECTED') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs transition-all ${className}`}
        title="Real-time Socket.IO connection active"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span>Live</span>
      </div>
    );
  }

  if (connectionState === 'CONNECTING' || connectionState === 'RECONNECTING') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 shadow-xs transition-all ${className}`}
        title="Reconnecting to real-time server..."
      >
        <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
        <span>Reconnecting...</span>
      </div>
    );
  }

  return (
    <button
      onClick={reconnect}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300 transition-all cursor-pointer ${className}`}
      title="Click to manually reconnect real-time updates"
    >
      <span className="flex h-2 w-2 rounded-full bg-slate-400"></span>
      <span>Live updates unavailable</span>
    </button>
  );
}
