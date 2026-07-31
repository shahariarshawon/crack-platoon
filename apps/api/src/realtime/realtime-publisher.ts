import crypto from 'node:crypto';
import type { RealtimeEvent, ServerEventName } from '@smart-waste/shared';
import { getSocketIO } from './socket-server.js';

export function createEventEnvelope<T>(
  type: ServerEventName,
  entityType: string,
  entityId: string,
  data: T,
  actorId?: string,
): RealtimeEvent<ServerEventName, T> {
  return {
    eventId: crypto.randomUUID(),
    type,
    occurredAt: new Date().toISOString(),
    entityType,
    entityId,
    actorId,
    data,
  };
}

export class RealtimePublisher {
  public static publishToUser<T>(
    userId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`user:${userId}`).emit(type, event);
  }

  public static publishToHouse<T>(
    houseId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`house:${houseId}`).emit(type, event);
  }

  public static publishToArea<T>(
    areaId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`area:${areaId}`).emit(type, event);
  }

  public static publishToVan<T>(
    vanId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`van:${vanId}`).emit(type, event);
  }

  public static publishToSTS<T>(
    stsId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`sts:${stsId}`).emit(type, event);
  }

  public static publishToLandfill<T>(
    landfillId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`landfill:${landfillId}`).emit(type, event);
  }

  public static publishToTruck<T>(
    truckId: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`truck:${truckId}`).emit(type, event);
  }

  public static publishToRole<T>(
    role: string,
    type: ServerEventName,
    entityType: string,
    entityId: string,
    data: T,
    actorId?: string,
  ) {
    const io = getSocketIO();
    if (!io) return;
    const event = createEventEnvelope(type, entityType, entityId, data, actorId);
    io.to(`role:${role}`).emit(type, event);
  }
}
