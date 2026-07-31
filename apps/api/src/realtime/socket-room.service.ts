import type { Socket } from 'socket.io';
import type { AuthenticatedSocketUser } from './socket-auth.middleware.js';

export function joinAuthorizedRooms(socket: Socket): string[] {
  const user = socket.data.user as AuthenticatedSocketUser | undefined;
  if (!user) return [];

  const rooms: string[] = [];

  // User-specific room
  rooms.push(`user:${user.id}`);
  socket.join(`user:${user.id}`);

  // Role-specific room
  rooms.push(`role:${user.role}`);
  socket.join(`role:${user.role}`);

  // Area room
  if (user.areaId) {
    rooms.push(`area:${user.areaId}`);
    socket.join(`area:${user.areaId}`);
  }

  // STS room
  if (user.stsId) {
    rooms.push(`sts:${user.stsId}`);
    socket.join(`sts:${user.stsId}`);
  }

  // Landfill room
  if (user.landfillId) {
    rooms.push(`landfill:${user.landfillId}`);
    socket.join(`landfill:${user.landfillId}`);
  }

  // Houses owned by user
  if (user.houses && user.houses.length > 0) {
    for (const h of user.houses) {
      rooms.push(`house:${h.id}`);
      socket.join(`house:${h.id}`);
      if (h.areaId && !rooms.includes(`area:${h.areaId}`)) {
        rooms.push(`area:${h.areaId}`);
        socket.join(`area:${h.areaId}`);
      }
    }
  }

  // Assigned Manual Van
  if (user.assignedVan) {
    rooms.push(`van:${user.assignedVan.id}`);
    socket.join(`van:${user.assignedVan.id}`);
    if (user.assignedVan.stsId && !rooms.includes(`sts:${user.assignedVan.stsId}`)) {
      rooms.push(`sts:${user.assignedVan.stsId}`);
      socket.join(`sts:${user.assignedVan.stsId}`);
    }
    if (user.assignedVan.areaId && !rooms.includes(`area:${user.assignedVan.areaId}`)) {
      rooms.push(`area:${user.assignedVan.areaId}`);
      socket.join(`area:${user.assignedVan.areaId}`);
    }
  }

  // Assigned Truck
  if (user.assignedTruck) {
    rooms.push(`truck:${user.assignedTruck.id}`);
    socket.join(`truck:${user.assignedTruck.id}`);
    if (user.assignedTruck.landfillId && !rooms.includes(`landfill:${user.assignedTruck.landfillId}`)) {
      rooms.push(`landfill:${user.assignedTruck.landfillId}`);
      socket.join(`landfill:${user.assignedTruck.landfillId}`);
    }
  }

  return rooms;
}
