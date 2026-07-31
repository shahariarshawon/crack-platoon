export const ServerEventNames = {
  CONNECTION_READY: 'connection:ready',
  NOTIFICATION_NEW: 'notification:new',
  NOTIFICATION_UPDATED: 'notification:updated',

  PICKUP_CREATED: 'pickup:created',
  PICKUP_UPDATED: 'pickup:updated',
  PICKUP_ASSIGNED: 'pickup:assigned',
  PICKUP_COMPLETED: 'pickup:completed',
  PICKUP_CANCELLED: 'pickup:cancelled',

  VAN_STATUS_UPDATED: 'van:status-updated',
  VAN_LOCATION_UPDATED: 'van:location-updated',
  VAN_LOAD_UPDATED: 'van:load-updated',
  VAN_TRIP_UPDATED: 'van:trip-updated',

  STS_CAPACITY_UPDATED: 'sts:capacity-updated',
  STS_INCOMING_VAN_UPDATED: 'sts:incoming-van-updated',
  STS_VERIFICATION_COMPLETED: 'sts:verification-completed',
  STS_NEAR_FULL: 'sts:near-full',

  TRUCK_REQUEST_CREATED: 'truck-request:created',
  TRUCK_REQUEST_UPDATED: 'truck-request:updated',
  TRUCK_REQUEST_ASSIGNED: 'truck-request:assigned',
  TRUCK_REQUEST_COMPLETED: 'truck-request:completed',

  TRUCK_STATUS_UPDATED: 'truck:status-updated',
  TRUCK_LOCATION_UPDATED: 'truck:location-updated',
  TRUCK_LOAD_UPDATED: 'truck:load-updated',
  TRUCK_TRIP_UPDATED: 'truck:trip-updated',

  COMPLAINT_CREATED: 'complaint:created',
  COMPLAINT_UPDATED: 'complaint:updated',

  REWARD_UPDATED: 'reward:updated',
} as const;

export type ServerEventName = (typeof ServerEventNames)[keyof typeof ServerEventNames];
