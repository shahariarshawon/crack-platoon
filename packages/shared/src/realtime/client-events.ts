export const ClientEventNames = {
  NOTIFICATION_ACKNOWLEDGE: 'notification:acknowledge',
  LOCATION_VAN_UPDATE: 'location:van-update',
  LOCATION_TRUCK_UPDATE: 'location:truck-update',
  CONNECTION_PING: 'connection:ping',
} as const;

export type ClientEventName = (typeof ClientEventNames)[keyof typeof ClientEventNames];
