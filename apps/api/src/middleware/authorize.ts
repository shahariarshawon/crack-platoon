import type { UserRole } from '@prisma/client';
import type { Request, Response, NextFunction } from 'express';

import { AppError } from '../utils/customError.js';

export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized('User is not authenticated'));
    }

    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return next(
        AppError.forbidden(
          `User role '${req.user.role}' is not authorized to access this resource`,
        ),
      );
    }

    next();
  };
};
