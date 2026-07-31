import { useSocket } from '@/context/SocketContext';

export function useRealtimeStatus() {
  const { connectionState, isOnline, reconnect } = useSocket();
  return {
    connectionState,
    isConnected: connectionState === 'CONNECTED',
    isReconnecting: connectionState === 'RECONNECTING' || connectionState === 'CONNECTING',
    isDisconnected: connectionState === 'DISCONNECTED' || connectionState === 'AUTH_ERROR',
    isOnline,
    reconnect,
  };
}
