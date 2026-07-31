import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { stsService } from './sts.service.js';

export const getOverview = catchAsync(async (req: Request, res: Response) => {
  const result = await stsService.getOverview(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'STS overview fetched successfully',
    data: result,
  });
});

export const getIncomingVans = catchAsync(async (req: Request, res: Response) => {
  const result = await stsService.getIncomingVans(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Incoming vans fetched successfully',
    data: result,
  });
});

export const verifyVanWaste = catchAsync(async (req: Request, res: Response) => {
  const result = await stsService.verifyVanWaste(req.user!.id, req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Van waste verified successfully',
    data: result,
  });
});

export const createTruckRequest = catchAsync(async (req: Request, res: Response) => {
  const stsId = req.params.stsId as string;
  const result = await stsService.createTruckRequest(req.user!.id, stsId, req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Truck request submitted successfully',
    data: result,
  });
});
