import { Request, Response, NextFunction } from 'express';
import { OpenRouteService } from '../../integrations/openrouteservice/openrouteservice.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import prisma from '../../db/prisma.js';
import { emitToArea } from '../../services/socket.service.js';

export class LocationController {
  public static async geocode(req: Request, res: Response, next: NextFunction) {
    try {
      const text = req.body.text || req.query.text;
      const results = await OpenRouteService.geocode(String(text));
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Geocoding results retrieved',
        data: results,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async reverseGeocode(req: Request, res: Response, next: NextFunction) {
    try {
      const { latitude, longitude } = req.body;
      const result = await OpenRouteService.reverseGeocode(Number(latitude), Number(longitude));
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Reverse geocoding result retrieved',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async pingLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { latitude, longitude, accuracy, heading, speed, vanId, truckId, tripId } = req.body;
      const userId = req.user!.id;

      const ping = await prisma.locationPing.create({
        data: {
          userId,
          vanId,
          truckId,
          tripId,
          latitude: Number(latitude),
          longitude: Number(longitude),
          accuracy: accuracy ? Number(accuracy) : null,
          heading: heading ? Number(heading) : null,
          speed: speed ? Number(speed) : null,
        },
      });

      if (vanId) {
        emitToArea('all', 'van:location-updated', {
          vanId,
          latitude: ping.latitude,
          longitude: ping.longitude,
          updatedAt: ping.capturedAt.toISOString(),
        });
      }

      if (truckId) {
        emitToArea('all', 'truck:location-updated', {
          truckId,
          latitude: ping.latitude,
          longitude: ping.longitude,
          updatedAt: ping.capturedAt.toISOString(),
        });
      }

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Location ping saved',
        data: ping,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getManualVanRoute(req: Request, res: Response, next: NextFunction) {
    try {
      const { start, waypoints, end } = req.body;
      const coords: [number, number][] = [
        [start.longitude, start.latitude],
        ...(waypoints || []).map((w: any) => [w.longitude, w.latitude] as [number, number]),
      ];
      if (end) {
        coords.push([end.longitude, end.latitude]);
      }

      const route = await OpenRouteService.getDirections('cycling-regular', coords);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Manual pedal van cycling route calculated',
        data: route,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getTruckRoute(req: Request, res: Response, next: NextFunction) {
    try {
      const { start, waypoints, end } = req.body;
      const coords: [number, number][] = [
        [start.longitude, start.latitude],
        ...(waypoints || []).map((w: any) => [w.longitude, w.latitude] as [number, number]),
      ];
      if (end) {
        coords.push([end.longitude, end.latitude]);
      }

      const route = await OpenRouteService.getDirections('driving-hgv', coords);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Motorized truck HGV route calculated',
        data: route,
      });
    } catch (error) {
      next(error);
    }
  }
}
