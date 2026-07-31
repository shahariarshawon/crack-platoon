import { ApiErrorCode } from '@smart-waste/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly errors?: unknown;

  constructor(
    message: string,
    statusCode = 500,
    code: string = ApiErrorCode.INTERNAL_SERVER_ERROR,
    errors?: unknown,
    isOperational = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, code: string = ApiErrorCode.VALIDATION_ERROR, errors?: unknown) {
    return new AppError(message, 400, code, errors);
  }

  static unauthorized(message = 'Unauthorized access', code: string = ApiErrorCode.AUTHENTICATION_REQUIRED) {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Access forbidden', code: string = ApiErrorCode.ACCESS_DENIED) {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Resource not found', code: string = ApiErrorCode.RESOURCE_NOT_FOUND) {
    return new AppError(message, 404, code);
  }

  static conflict(message: string, code: string = ApiErrorCode.DUPLICATE_RESOURCE) {
    return new AppError(message, 409, code);
  }

  static internal(message = 'Internal server error') {
    return new AppError(message, 500, ApiErrorCode.INTERNAL_SERVER_ERROR, undefined, false);
  }
}
