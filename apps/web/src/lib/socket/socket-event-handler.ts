import type { QueryClient } from '@tanstack/react-query';
import type { Socket } from 'socket.io-client';
import { ServerEventNames, type RealtimeEvent } from '@smart-waste/shared';
import { toast } from 'sonner';
import { queryKeys } from '@/lib/query/query-keys';

const PROCESSED_EVENTS_MAX = 200;
const processedEventIds = new Set<string>();
const entityTimestampMap = new Map<string, number>();

function isDuplicateOrStale(event: RealtimeEvent<string, any>): boolean {
  if (!event.eventId) return false;

  // 1. Deduplication Check
  if (processedEventIds.has(event.eventId)) {
    return true;
  }

  processedEventIds.add(event.eventId);
  if (processedEventIds.size > PROCESSED_EVENTS_MAX) {
    const firstKey = processedEventIds.values().next().value;
    if (firstKey) processedEventIds.delete(firstKey);
  }

  // 2. Event Order & Timestamp Check
  if (event.occurredAt && event.entityId) {
    const eventTime = new Date(event.occurredAt).getTime();
    const lastSeenTime = entityTimestampMap.get(event.entityId);

    if (lastSeenTime && eventTime < lastSeenTime) {
      return true; // Ignore stale out-of-order event
    }
    entityTimestampMap.set(event.entityId, eventTime);
  }

  return false;
}

export function registerCentralSocketEventHandlers(socket: Socket, queryClient: QueryClient) {
  // Pickup Events
  socket.on(ServerEventNames.PICKUP_CREATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.pendingRequests });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.vanDriver });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.areaHead });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.mayor });
  });

  socket.on(ServerEventNames.PICKUP_COMPLETED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.pendingRequests });
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.incomingVans });
    queryClient.invalidateQueries({ queryKey: queryKeys.rewards.me });
  });

  socket.on(ServerEventNames.PICKUP_CANCELLED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.pendingRequests });
  });

  // Van Events
  socket.on(ServerEventNames.VAN_STATUS_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.trips });
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.incomingVans });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.vanDriver });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
  });

  socket.on(ServerEventNames.VAN_LOAD_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.incomingVans });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.vanDriver });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
  });

  socket.on(ServerEventNames.VAN_LOCATION_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    if (event.data?.vanId) {
      queryClient.setQueryData(['van-location', event.data.vanId], event.data);
    }
  });

  // STS Events
  socket.on(ServerEventNames.STS_CAPACITY_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.areaHead });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.mayor });
  });

  socket.on(ServerEventNames.STS_NEAR_FULL, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
    toast.warning(`STS Capacity Warning: ${event.data?.name || 'Station'} is near full capacity!`, {
      id: `sts-near-full-${event.entityId}`,
    });
  });

  socket.on(ServerEventNames.STS_VERIFICATION_COMPLETED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.incomingVans });
    queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
  });

  // Truck Request Events
  socket.on(ServerEventNames.TRUCK_REQUEST_CREATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
    queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
  });

  socket.on(ServerEventNames.TRUCK_REQUEST_ASSIGNED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
  });

  socket.on(ServerEventNames.TRUCK_STATUS_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.landfills.receiving });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.mayor });
  });

  socket.on(ServerEventNames.TRUCK_LOCATION_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    if (event.data?.truckId) {
      queryClient.setQueryData(['truck-location', event.data.truckId], event.data);
    }
  });

  // Complaints & Rewards
  socket.on(ServerEventNames.COMPLAINT_CREATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.areaHead });
  });

  socket.on(ServerEventNames.COMPLAINT_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.areaHead });
  });

  socket.on(ServerEventNames.REWARD_UPDATED, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.rewards.me });
    queryClient.invalidateQueries({ queryKey: queryKeys.rewards.transactions });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
  });

  // Notification Events
  socket.on(ServerEventNames.NOTIFICATION_NEW, (event: RealtimeEvent) => {
    if (isDuplicateOrStale(event)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });

    const notif = event.data;
    if (notif?.title && notif?.message) {
      toast.info(notif.title, {
        description: notif.message,
        id: `notif-${event.eventId}`,
      });
    }
  });
}
