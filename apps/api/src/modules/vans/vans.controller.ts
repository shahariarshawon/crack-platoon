import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { vansService } from './vans.service.js';

export const getCurrentLoad = catchAsync(async (req: Request, res: Response) => {
  const result = await vansService.getCurrentLoad(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Current van load fetched successfully',
    data: result,
  });
});

export const getPendingRequests = catchAsync(async (req: Request, res: Response) => {
  const result = await vansService.getPendingRequests(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Pending pickup requests fetched successfully',
    data: result,
  });
});

export const getTrips = catchAsync(async (req: Request, res: Response) => {
  const result = await vansService.getTrips(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Van trips fetched successfully',
    data: result,
  });
});

export const startTrip = catchAsync(async (req: Request, res: Response) => {
  const result = await vansService.startTrip(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Pedal van trip started successfully',
    data: result,
  });
});

export const getCurrentTrip = catchAsync(async (req: Request, res: Response) => {
  const result = await vansService.getCurrentTrip(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Current van trip fetched successfully',
    data: result,
  });
});

export const updateVanStatus = catchAsync(async (req: Request, res: Response) => {
  const { status } = req.body;
  const result = await vansService.updateVanStatus(req.user!.id, status);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Van status updated successfully',
    data: result,
  });
});

export const updateVanLoad = catchAsync(async (req: Request, res: Response) => {
  const { additionalKg } = req.body;
  const result = await vansService.updateVanLoad(req.user!.id, Number(additionalKg || 0));
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Van load updated successfully',
    data: result,
  });
});
