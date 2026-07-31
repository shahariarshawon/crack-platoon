import type { Server as HTTPServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { ServerEventNames } from '@smart-waste/shared';
import { env } from '../config/env.js';
import { socketAuthMiddleware, type AuthenticatedSocketUser } from './socket-auth.middleware.js';
import { joinAuthorizedRooms } from './socket-room.service.js';
import { registerSocketLocationHandlers } from './socket-location.handlers.js';
import { registerSocketNotificationHandlers } from './socket-notification.handlers.js';

let io: SocketIOServer | null = null;

export function initSocketIO(server: HTTPServer): SocketIOServer {
  if (io) {
    return io;
  }

  const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());

  io = new SocketIOServer(server, {
    cors: {
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    const user = socket.data.user as AuthenticatedSocketUser | undefined;
    if (!user) {
      socket.disconnect(true);
      return;
    }

    const joinedRooms = joinAuthorizedRooms(socket);

    socket.emit(ServerEventNames.CONNECTION_READY, {
      eventId: crypto.randomUUID(),
      type: ServerEventNames.CONNECTION_READY,
      occurredAt: new Date().toISOString(),
      entityType: 'User',
      entityId: user.id,
      data: {
        userId: user.id,
        role: user.role,
        rooms: joinedRooms,
        connectedAt: new Date().toISOString(),
      },
    });

    registerSocketLocationHandlers(socket);
    registerSocketNotificationHandlers(socket);

    socket.on('disconnect', () => {
      // Disconnected cleanly
    });
  });

  return io;
}

export function getSocketIO(): SocketIOServer | null {
  return io;
}

export async function closeSocketIO(): Promise<void> {
  if (io) {
    await new Promise<void>((resolve) => {
      io?.close(() => {
        io = null;
        resolve();
      });
    });
  }
}
