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
