export type RealtimeEvent<TType extends string = string, TData = any> = {
  eventId: string;
  type: TType;
  occurredAt: string; // ISO 8601 date string
  entityType: string;
  entityId: string;
  entityVersion?: number;
  actorId?: string;
  data: TData;
};
