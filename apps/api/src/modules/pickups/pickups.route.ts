import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { cancelPickup, confirmQrPickup, createPickup, getPickups } from './pickups.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', getPickups);
router.post('/', authorize(UserRole.HOUSE_OWNER), createPickup);
router.patch('/:id/cancel', authorize(UserRole.HOUSE_OWNER), cancelPickup);
router.patch('/:pickupId/qr-confirm', authorize(UserRole.VAN_DRIVER), confirmQrPickup);

export default router;
