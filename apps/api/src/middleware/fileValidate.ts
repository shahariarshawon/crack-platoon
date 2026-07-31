import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../utils/customError.js';

export interface FileValidationOptions {
  allowedMimeTypes?: string[];
  maxSizeBytes?: number;
}

const DEFAULT_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export const validateFile = (options: FileValidationOptions = {}) => {
  const allowedTypes = options.allowedMimeTypes || DEFAULT_ALLOWED_TYPES;
  const maxSize = options.maxSizeBytes || DEFAULT_MAX_SIZE;

  return (req: Request, _res: Response, next: NextFunction) => {
    const file = (req as unknown as { file?: { mimetype: string; size: number } }).file;

    if (!file) {
      return next();
    }

    if (!allowedTypes.includes(file.mimetype)) {
      return next(
        AppError.badRequest(
          `Invalid file type. Allowed formats: ${allowedTypes.join(', ')}`,
        ),
      );
    }

    if (file.size > maxSize) {
      return next(
        AppError.badRequest(
          `File size exceeds limit of ${(maxSize / (1024 * 1024)).toFixed(1)} MB`,
        ),
      );
    }

    next();
  };
};
