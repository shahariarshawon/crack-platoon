import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiErrorCode } from '@smart-waste/shared';
import { AppError } from '../utils/customError.js';
import { sendError } from '../utils/apiResponse.js';

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let code: string = ApiErrorCode.INTERNAL_SERVER_ERROR;
  let fieldErrors: Record<string, string[]> | undefined;
  let details: unknown;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;
    details = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    code = ApiErrorCode.VALIDATION_ERROR;
    const formattedErrors: Record<string, string[]> = {};
    err.issues.forEach((issue) => {
      const field = issue.path.join('.') || 'body';
      if (!formattedErrors[field]) {
        formattedErrors[field] = [];
      }
      formattedErrors[field].push(issue.message);
    });
    fieldErrors = formattedErrors;
  }

  // Prevent leaking stack trace, Prisma internals, SQL or secrets in production
  return sendError({
    res,
    statusCode,
    message,
    code,
    fieldErrors,
    details: process.env.NODE_ENV !== 'production' ? details || err.stack : undefined,
  });
};
