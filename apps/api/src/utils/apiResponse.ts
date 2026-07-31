import type { Response } from 'express';

export interface ApiResponseOptions<T> {
  res: Response;
  statusCode?: number;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export const sendSuccess = <T>({
  res,
  statusCode = 200,
  message,
  data,
  meta,
}: ApiResponseOptions<T>) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
    ...(meta !== undefined && { meta }),
  });
};

export const sendError = (
  res: Response,
  statusCode = 500,
  message = 'An error occurred',
  errors: unknown = null,
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors !== null && errors !== undefined ? { errors } : {}),
  });
};
