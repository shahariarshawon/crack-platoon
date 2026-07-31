import type { Response } from 'express';
import { ApiErrorCode, type ApiSuccess, type ApiFailure } from '@smart-waste/shared';

export interface SendSuccessParams<T> {
  res: Response;
  statusCode?: number;
  message?: string;
  data: T;
  meta?: ApiSuccess<T>['meta'];
}

export const sendSuccess = <T>({
  res,
  statusCode = 200,
  message,
  data,
  meta,
}: SendSuccessParams<T>) => {
  const payload: ApiSuccess<T> = {
    success: true,
    ...(message ? { message } : {}),
    data,
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
};

export interface SendErrorParams {
  res: Response;
  statusCode?: number;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
  details?: unknown;
}

export const sendError = ({
  res,
  statusCode = 500,
  message = 'An unexpected error occurred',
  code = ApiErrorCode.INTERNAL_SERVER_ERROR,
  fieldErrors,
  details,
}: SendErrorParams) => {
  const payload: ApiFailure = {
    success: false,
    message,
    error: {
      code,
      ...(fieldErrors ? { fieldErrors } : {}),
      ...(details !== undefined && process.env.NODE_ENV !== 'production' ? { details } : {}),
    },
  };
  return res.status(statusCode).json(payload);
};
