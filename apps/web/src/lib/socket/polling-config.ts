import type { SocketConnectionState } from './socket-status';

export const pollingIntervals = {
  notifications: 15_000,
  activePickups: 10_000,
  vanOperation: 15_000,
  stsCapacity: 15_000,
  truckOperation: 15_000,
  aggregateDashboard: 30_000,
} as const;

export function getFallbackRefetchInterval({
  socketStatus,
  interval,
}: {
  socketStatus: SocketConnectionState;
  interval: number;
}): number | false {
  if (socketStatus === 'CONNECTED') {
    return false;
  }
  return interval;
}
