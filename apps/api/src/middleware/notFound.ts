import type { Request, Response } from 'express';
import { ApiErrorCode } from '@smart-waste/shared';
import { sendError } from '../utils/apiResponse.js';

export const notFoundHandler = (req: Request, res: Response) => {
  return sendError({
    res,
    statusCode: 404,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
    code: ApiErrorCode.RESOURCE_NOT_FOUND,
  });
};
