import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { rewardsService } from './rewards.service.js';

export const getMyRewardAccount = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.getMyRewardAccount(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Reward account fetched successfully',
    data: result,
  });
});

export const getTransactions = catchAsync(async (req: Request, res: Response) => {
  const result = await rewardsService.getTransactions(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Reward transactions fetched successfully',
    data: result,
  });
});
