import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { trucksService } from './trucks.service.js';

export const getTrucks = catchAsync(async (_req: Request, res: Response) => {
  const result = await trucksService.getTrucks();
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Motorized trucks fetched successfully',
    data: result,
  });
});

export const getTruckRecommendations = catchAsync(async (req: Request, res: Response) => {
  const { truckRequestId } = req.query;
  const result = await trucksService.getTruckRecommendations(truckRequestId as string);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Truck recommendations generated successfully',
    data: result,
  });
});

export const dispatchTruck = catchAsync(async (req: Request, res: Response) => {
  const truckId = req.params.truckId as string;
  const result = await trucksService.dispatchTruck(req.user!.id, truckId, req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Truck dispatched successfully',
    data: result,
  });
});
