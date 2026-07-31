import type { Socket } from 'socket.io';
import { z } from 'zod';
import { ClientEventNames, ServerEventNames } from '@smart-waste/shared';
import prisma from '../db/prisma.js';
import { calculateHaversineDistanceMeters } from '../utils/geo.utils.js';
import type { AuthenticatedSocketUser } from './socket-auth.middleware.js';
import { RealtimePublisher } from './realtime-publisher.js';

const locationUpdateSchema = z.object({
  vanId: z.string().optional(),
  truckId: z.string().optional(),
  tripId: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().optional(),
  heading: z.number().optional(),
  speed: z.number().optional(),
});

// Memory cache to throttle DB writes: key -> { lat, lng, timestamp }
const lastLocationCache = new Map<string, { latitude: number; longitude: number; timestamp: number }>();

const MIN_PERSIST_INTERVAL_MS = 10_000; // 10 seconds
const MIN_PERSIST_DISTANCE_METERS = 15; // 15 meters

export function registerSocketLocationHandlers(socket: Socket) {
  const user = socket.data.user as AuthenticatedSocketUser | undefined;

  socket.on(ClientEventNames.LOCATION_VAN_UPDATE, async (payload: unknown, ack?: (res: any) => void) => {
    try {
      const parsed = locationUpdateSchema.safeParse(payload);
      if (!parsed.success) {
        if (ack) ack({ accepted: false, reason: 'INVALID_PAYLOAD', serverTime: new Date().toISOString() });
        return;
      }

      const data = parsed.data;
      const vanId = data.vanId || user?.assignedVan?.id;

      if (!vanId) {
        if (ack) ack({ accepted: false, reason: 'UNAUTHORIZED_OR_MISSING_VAN', serverTime: new Date().toISOString() });
        return;
      }

      // Verify user driver owns or is assigned to this van
      if (user?.role === 'VAN_DRIVER' && user.assignedVan?.id !== vanId) {
        if (ack) ack({ accepted: false, reason: 'FORBIDDEN_VAN_ACCESS', serverTime: new Date().toISOString() });
        return;
      }

      const now = Date.now();
      const cacheKey = `van:${vanId}`;
      const last = lastLocationCache.get(cacheKey);

      let shouldPersist = false;
      if (!last) {
        shouldPersist = true;
      } else {
        const timeDiff = now - last.timestamp;
        const dist = calculateHaversineDistanceMeters(data.latitude, data.longitude, last.latitude, last.longitude);
        if (timeDiff >= MIN_PERSIST_INTERVAL_MS || dist >= MIN_PERSIST_DISTANCE_METERS) {
          shouldPersist = true;
        }
      }

      if (shouldPersist) {
        lastLocationCache.set(cacheKey, { latitude: data.latitude, longitude: data.longitude, timestamp: now });
        await prisma.locationPing.create({
          data: {
            userId: user?.id || socket.id,
            vanId,
            tripId: data.tripId,
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy: data.accuracy,
            heading: data.heading,
            speed: data.speed,
          },
        });
      }

      const isoTime = new Date().toISOString();
      const locationData = {
        vanId,
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: data.accuracy,
        heading: data.heading,
        updatedAt: isoTime,
      };

      // Emit to authorized rooms
      RealtimePublisher.publishToVan(vanId, ServerEventNames.VAN_LOCATION_UPDATED, 'ManualVan', vanId, locationData, user?.id);
      if (user?.assignedVan?.stsId) {
        RealtimePublisher.publishToSTS(user.assignedVan.stsId, ServerEventNames.VAN_LOCATION_UPDATED, 'ManualVan', vanId, locationData, user?.id);
      }
      if (user?.assignedVan?.areaId) {
        RealtimePublisher.publishToArea(user.assignedVan.areaId, ServerEventNames.VAN_LOCATION_UPDATED, 'ManualVan', vanId, locationData, user?.id);
      }
      RealtimePublisher.publishToRole('MAYOR', ServerEventNames.VAN_LOCATION_UPDATED, 'ManualVan', vanId, locationData, user?.id);

      if (ack) ack({ accepted: true, serverTime: isoTime });
    } catch {
      if (ack) ack({ accepted: false, reason: 'SERVER_ERROR', serverTime: new Date().toISOString() });
    }
  });

  socket.on(ClientEventNames.LOCATION_TRUCK_UPDATE, async (payload: unknown, ack?: (res: any) => void) => {
    try {
      const parsed = locationUpdateSchema.safeParse(payload);
      if (!parsed.success) {
        if (ack) ack({ accepted: false, reason: 'INVALID_PAYLOAD', serverTime: new Date().toISOString() });
        return;
      }

      const data = parsed.data;
      const truckId = data.truckId || user?.assignedTruck?.id;

      if (!truckId) {
        if (ack) ack({ accepted: false, reason: 'UNAUTHORIZED_OR_MISSING_TRUCK', serverTime: new Date().toISOString() });
        return;
      }

      if (user?.role === 'TRUCK_DRIVER' && user.assignedTruck?.id !== truckId) {
        if (ack) ack({ accepted: false, reason: 'FORBIDDEN_TRUCK_ACCESS', serverTime: new Date().toISOString() });
        return;
      }

      const now = Date.now();
      const cacheKey = `truck:${truckId}`;
      const last = lastLocationCache.get(cacheKey);

      let shouldPersist = false;
      if (!last) {
        shouldPersist = true;
      } else {
        const timeDiff = now - last.timestamp;
        const dist = calculateHaversineDistanceMeters(data.latitude, data.longitude, last.latitude, last.longitude);
        if (timeDiff >= MIN_PERSIST_INTERVAL_MS || dist >= MIN_PERSIST_DISTANCE_METERS) {
          shouldPersist = true;
        }
      }

      if (shouldPersist) {
        lastLocationCache.set(cacheKey, { latitude: data.latitude, longitude: data.longitude, timestamp: now });
        await prisma.locationPing.create({
          data: {
            userId: user?.id || socket.id,
            truckId,
            tripId: data.tripId,
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy: data.accuracy,
            heading: data.heading,
            speed: data.speed,
          },
        });
      }

      const isoTime = new Date().toISOString();
      const locationData = {
        truckId,
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: data.accuracy,
        heading: data.heading,
        updatedAt: isoTime,
      };

      RealtimePublisher.publishToTruck(truckId, ServerEventNames.TRUCK_LOCATION_UPDATED, 'Truck', truckId, locationData, user?.id);
      if (user?.assignedTruck?.landfillId) {
        RealtimePublisher.publishToLandfill(user.assignedTruck.landfillId, ServerEventNames.TRUCK_LOCATION_UPDATED, 'Truck', truckId, locationData, user?.id);
      }
      RealtimePublisher.publishToRole('MAYOR', ServerEventNames.TRUCK_LOCATION_UPDATED, 'Truck', truckId, locationData, user?.id);

      if (ack) ack({ accepted: true, serverTime: isoTime });
    } catch {
      if (ack) ack({ accepted: false, reason: 'SERVER_ERROR', serverTime: new Date().toISOString() });
    }
  });
}
