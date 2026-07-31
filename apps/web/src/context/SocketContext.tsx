'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/components/AuthProvider';
import { connectSocketClient, disconnectSocketClient, getSocketClient } from '@/lib/socket/socket-client';
import type { SocketConnectionState } from '@/lib/socket/socket-status';
import { registerCentralSocketEventHandlers } from '@/lib/socket/socket-event-handler';
import { listenTabMessages } from '@/lib/socket/tab-sync';
import { queryKeys } from '@/lib/query/query-keys';

interface SocketContextType {
  socket: Socket | null;
  connectionState: SocketConnectionState;
  isOnline: boolean;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connectionState: 'DISCONNECTED',
  isOnline: true,
  reconnect: () => {},
});

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionState, setConnectionState] = useState<SocketConnectionState>('DISCONNECTED');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Monitor network online/offline state
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      if (token && connectionState === 'OFFLINE') {
        setConnectionState('RECONNECTING');
        connectSocketClient(token);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setConnectionState('OFFLINE');
    };

    setIsOnline(navigator.onLine);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [token, connectionState]);

  // Listen to tab messages (e.g. cross-tab notification read sync)
  useEffect(() => {
    const cleanup = listenTabMessages((msg) => {
      if (msg.type === 'NOTIFICATION_READ') {
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });
      }
    });
    return cleanup;
  }, [queryClient]);

  // Connect & setup socket instance on user auth change
  useEffect(() => {
    if (!token || !user) {
      disconnectSocketClient();
      setSocket(null);
      setConnectionState('DISCONNECTED');
      return;
    }

    setConnectionState('CONNECTING');
    const s = connectSocketClient(token);
    if (!s) return;

    setSocket(s);

    const onConnect = () => {
      setConnectionState('CONNECTED');
      registerCentralSocketEventHandlers(s, queryClient);

      // Targeted resync after reconnection to prevent stale state
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });
      if (user.role === 'HOUSE_OWNER') {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
        queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
      } else if (user.role === 'VAN_DRIVER') {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.vanDriver });
        queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
      } else if (user.role === 'STS_MANAGER') {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
        queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
      } else if (user.role === 'LANDFILL_MANAGER') {
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
        queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
      }
    };

    const onDisconnect = (reason: string) => {
      if (reason === 'io server disconnect') {
        setConnectionState('AUTH_ERROR');
      } else {
        setConnectionState('DISCONNECTED');
      }
    };

    const onConnectError = () => {
      setConnectionState('RECONNECTING');
    };

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    s.on('connect_error', onConnectError);

    if (s.connected) {
      onConnect();
    }

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.off('connect_error', onConnectError);
    };
  }, [token, user, queryClient]);

  const reconnect = () => {
    if (token) {
      setConnectionState('RECONNECTING');
      connectSocketClient(token);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, connectionState, isOnline, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
