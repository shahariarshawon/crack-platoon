import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { houseOwnerService } from './house-owner.service.js';

export const getMyHouses = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await houseOwnerService.getMyHouses(userId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Houses fetched successfully',
    data: result,
  });
});

export const createPickupRequest = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await houseOwnerService.createPickupRequest(userId, req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Pickup request created successfully',
    data: result,
  });
});

export const getPickupRequests = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await houseOwnerService.getPickupRequests(userId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Pickup requests fetched successfully',
    data: result,
  });
});

export const getNotifications = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await houseOwnerService.getNotifications(userId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Notifications fetched successfully',
    data: result,
  });
});

export const classifyWasteWithAI = catchAsync(async (req: Request, res: Response) => {
  const result = await houseOwnerService.classifyWasteWithAI(req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'AI waste classification completed',
    data: result,
  });
});
