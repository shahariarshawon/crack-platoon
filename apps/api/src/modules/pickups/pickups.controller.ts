import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { pickupsService } from './pickups.service.js';

export const getPickups = catchAsync(async (req: Request, res: Response) => {
  const result = await pickupsService.getPickups(req.user!.id, req.user!.role);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Pickup requests fetched successfully',
    data: result,
  });
});

export const createPickup = catchAsync(async (req: Request, res: Response) => {
  const result = await pickupsService.createPickup(req.user!.id, req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Pickup request created successfully',
    data: result,
  });
});

export const cancelPickup = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const result = await pickupsService.cancelPickup(req.user!.id, id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Pickup request cancelled successfully',
    data: result,
  });
});

export const confirmQrPickup = catchAsync(async (req: Request, res: Response) => {
  const pickupId = req.params.pickupId as string;
  const result = await pickupsService.confirmQrPickup(req.user!.id, pickupId, req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Pickup confirmed and recorded successfully',
    data: result,
  });
});
