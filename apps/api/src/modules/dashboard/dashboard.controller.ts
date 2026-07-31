import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { dashboardService } from './dashboard.service.js';

export const getHouseOwnerDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getHouseOwnerDashboard(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'House owner dashboard data fetched',
    data: result,
  });
});

export const getVanDriverDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getVanDriverDashboard(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Van driver dashboard data fetched',
    data: result,
  });
});

export const getSTSManagerDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getSTSManagerDashboard(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'STS manager dashboard data fetched',
    data: result,
  });
});

export const getLandfillManagerDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getLandfillManagerDashboard(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Landfill manager dashboard data fetched',
    data: result,
  });
});

export const getAreaHeadDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getAreaHeadDashboard(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Area head dashboard data fetched',
    data: result,
  });
});

export const getMayorDashboard = catchAsync(async (_req: Request, res: Response) => {
  const result = await dashboardService.getMayorDashboard();
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Mayor dashboard data fetched',
    data: result,
  });
});
