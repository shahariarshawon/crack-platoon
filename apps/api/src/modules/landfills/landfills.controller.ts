import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { landfillsService } from './landfills.service.js';

export const receiveTruck = catchAsync(async (req: Request, res: Response) => {
  const landfillId = req.params.landfillId as string;
  const result = await landfillsService.receiveTruck(req.user!.id, landfillId, req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Truck waste received and recorded successfully',
    data: result,
  });
});

export const getReceivingHistory = catchAsync(async (req: Request, res: Response) => {
  const result = await landfillsService.getReceivingHistory(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Landfill receiving history fetched successfully',
    data: result,
  });
});
