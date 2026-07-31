import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';
import { validateRequest } from '../../middleware/validate.js';
import {
  createStaff,
  getCurrentUser,
  login,
  logout,
  refreshToken,
  register,
} from './auth.controller.js';
import {
  createStaffSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from './auth.schema.js';

const router = Router();

// Public routes
router.post('/register', validateRequest(registerSchema), register);
router.post('/login', authRateLimiter, validateRequest(loginSchema), login);
router.post('/refresh-token', validateRequest(refreshTokenSchema), refreshToken);

// Protected routes
router.use(authenticate);

router.get('/me', getCurrentUser);
router.post('/logout', logout);

// Admin / Authority only routes
router.post(
  '/create-staff',
  authorize(UserRole.MAYOR, UserRole.AREA_HEAD),
  validateRequest(createStaffSchema),
  createStaff,
);

export default router;
