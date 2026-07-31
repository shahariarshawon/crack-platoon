import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { healthService } from './health.service.js';

export const getHealthStatus = catchAsync(async (_req: Request, res: Response) => {
  const result = await healthService.performHealthCheck();

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Smart Waste API is running and connected to Neon Database',
    data: result,
  });
});
