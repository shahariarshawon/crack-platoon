export type ApiSuccess<T> = {
  success: true;
  message?: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
};

export type ApiFailure = {
  success: false;
  message: string;
  error: {
    code: string;
    fieldErrors?: Record<string, string[]>;
    details?: unknown;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export const ApiErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_REQUIRED: 'AUTHENTICATION_REQUIRED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCESS_DENIED: 'ACCESS_DENIED',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  DUPLICATE_RESOURCE: 'DUPLICATE_RESOURCE',
  ACTIVE_PICKUP_EXISTS: 'ACTIVE_PICKUP_EXISTS',
  INVALID_QR_CODE: 'INVALID_QR_CODE',
  QR_ALREADY_USED: 'QR_ALREADY_USED',
  VAN_CAPACITY_EXCEEDED: 'VAN_CAPACITY_EXCEEDED',
  VAN_TRIP_LIMIT_REACHED: 'VAN_TRIP_LIMIT_REACHED',
  TRUCK_CAPACITY_EXCEEDED: 'TRUCK_CAPACITY_EXCEEDED',
  DRIVER_HOUR_LIMIT_EXCEEDED: 'DRIVER_HOUR_LIMIT_EXCEEDED',
  REWARD_ALREADY_GRANTED: 'REWARD_ALREADY_GRANTED',
  INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];
