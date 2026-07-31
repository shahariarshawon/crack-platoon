import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

let io: SocketIOServer | null = null;

const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'your_jwt_access_secret_here';

export function initSocketIO(server: HTTPServer): SocketIOServer {
  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) {
      return next(new Error('Authentication token required'));
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (socket as any).user = decoded;
      next();
    } catch {
      next(new Error('Invalid socket authentication token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    if (user?.id) {
      socket.join(`user:${user.id}`);
    }
    if (user?.role) {
      socket.join(`role:${user.role}`);
    }
    if (user?.areaId) {
      socket.join(`area:${user.areaId}`);
    }

    socket.on('disconnect', () => {
      // Disconnected cleanly
    });
  });

  return io;
}

export function getSocketIO(): SocketIOServer | null {
  return io;
}

export function emitToUser(userId: string, event: string, payload: any) {
  if (io) {
    io.to(`user:${userId}`).emit(event, payload);
  }
}

export function emitToRole(role: string, event: string, payload: any) {
  if (io) {
    io.to(`role:${role}`).emit(event, payload);
  }
}

export function emitToArea(areaId: string, event: string, payload: any) {
  if (io) {
    io.to(`area:${areaId}`).emit(event, payload);
  }
}
