'use client';

import React from 'react';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';

export function RealtimeOfflineBanner() {
  const { isConnected, connectionState, isOnline, reconnect } = useRealtimeStatus();

  if (isConnected) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs font-medium text-amber-800 dark:text-amber-300 flex items-center justify-between transition-all">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        <span>
          {!isOnline
            ? 'You are offline. Periodic background polling will resume once network connection is restored.'
            : connectionState === 'RECONNECTING'
            ? 'Real-time WebSocket re-establishing... Background polling active.'
            : 'Real-time socket connection inactive. Periodic polling fallback active.'}
        </span>
      </div>
      {isOnline && connectionState !== 'RECONNECTING' && (
        <button
          onClick={reconnect}
          className="underline hover:text-amber-900 dark:hover:text-amber-200 font-semibold cursor-pointer"
        >
          Reconnect
        </button>
      )}
    </div>
  );
}
