import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { validateRequest } from '../../middleware/validate.js';
import {
  classifyWasteWithAI,
  createPickupRequest,
  getMyHouses,
  getNotifications,
  getPickupRequests,
} from './house-owner.controller.js';
import {
  aiClassifyWasteSchema,
  createPickupRequestSchema,
} from './house-owner.schema.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/my-houses', getMyHouses);
router.get('/pickup-requests', authorize(UserRole.HOUSE_OWNER), getPickupRequests);
router.post(
  '/pickup-request',
  authorize(UserRole.HOUSE_OWNER),
  validateRequest(createPickupRequestSchema),
  createPickupRequest,
);
router.get('/notifications', getNotifications);
router.post(
  '/ai-classify-waste',
  validateRequest(aiClassifyWasteSchema),
  classifyWasteWithAI,
);

export default router;
