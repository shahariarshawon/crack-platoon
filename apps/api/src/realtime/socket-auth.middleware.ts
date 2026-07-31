import type { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import prisma from '../db/prisma.js';

export interface AuthenticatedSocketUser {
  id: string;
  email: string;
  role: string;
  areaId: string | null;
  stsId: string | null;
  landfillId: string | null;
  houses: { id: string; areaId: string }[];
  assignedVan: { id: string; stsId: string; areaId: string } | null;
  assignedTruck: { id: string; landfillId: string } | null;
}

export async function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void) {
  try {
    const rawHeader = socket.handshake.headers?.authorization;
    const bearerToken = typeof rawHeader === 'string' && rawHeader.startsWith('Bearer ') ? rawHeader.slice(7) : undefined;
    const token = socket.handshake.auth?.token || bearerToken;

    if (!token) {
      return next(new Error('Authentication failed: token required'));
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { id: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        areaId: true,
        stsId: true,
        landfillId: true,
        houses: { select: { id: true, areaId: true } },
        assignedVan: { select: { id: true, stsId: true, areaId: true } },
        assignedTruck: { select: { id: true, landfillId: true } },
      },
    });

    if (!user || !user.isActive) {
      return next(new Error('Authentication failed: user inactive or not found'));
    }

    socket.data.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      areaId: user.areaId,
      stsId: user.stsId,
      landfillId: user.landfillId,
      houses: user.houses,
      assignedVan: user.assignedVan,
      assignedTruck: user.assignedTruck,
    } as AuthenticatedSocketUser;

    next();
  } catch {
    return next(new Error('Authentication failed: invalid token'));
  }
}
