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

export const updateTruckStatus = catchAsync(async (req: Request, res: Response) => {
  const truckId = req.params.truckId as string;
  const { status } = req.body;
  const result = await trucksService.updateTruckStatus(req.user!.id, truckId, status);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Truck status updated successfully',
    data: result,
  });
});

export const recordTruckLoading = catchAsync(async (req: Request, res: Response) => {
  const truckId = req.params.truckId as string;
  const result = await trucksService.recordTruckLoading(req.user!.id, truckId, req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Truck loading record created successfully',
    data: result,
  });
});

export const getDriverHours = catchAsync(async (req: Request, res: Response) => {
  const driverId = req.params.driverId as string;
  const result = await trucksService.getDriverHours(driverId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Driver hours fetched successfully',
    data: result,
  });
});
