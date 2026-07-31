import type { Server as HTTPServer } from 'node:http';
import type { Server as SocketIOServer } from 'socket.io';
import { ServerEventNames, type ServerEventName } from '@smart-waste/shared';
import { getSocketIO as getIO, initSocketIO as initIO, closeSocketIO as closeIO } from '../realtime/socket-server.js';
import { createEventEnvelope } from '../realtime/realtime-publisher.js';

export function initSocketIO(server: HTTPServer): SocketIOServer {
  return initIO(server);
}

export async function closeSocketIO(): Promise<void> {
  return closeIO();
}

export function getSocketIO(): SocketIOServer | null {
  return getIO();
}

export function emitToUser(userId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'User', userId, payload);
    io.to(`user:${userId}`).emit(event, envelope);
  }
}

export function emitToRole(role: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'Role', role, payload);
    io.to(`role:${role}`).emit(event, envelope);
  }
}

export function emitToArea(areaId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'Area', areaId, payload);
    io.to(`area:${areaId}`).emit(event, envelope);
  }
}

export function emitToSTS(stsId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'STS', stsId, payload);
    io.to(`sts:${stsId}`).emit(event, envelope);
  }
}

export function emitToVan(vanId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'ManualVan', vanId, payload);
    io.to(`van:${vanId}`).emit(event, envelope);
  }
}

export function emitToTruck(truckId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'Truck', truckId, payload);
    io.to(`truck:${truckId}`).emit(event, envelope);
  }
}

export function emitToLandfill(landfillId: string, event: string, payload: any) {
  const io = getIO();
  if (io) {
    const envelope = createEventEnvelope(event as ServerEventName, 'Landfill', landfillId, payload);
    io.to(`landfill:${landfillId}`).emit(event, envelope);
  }
}
