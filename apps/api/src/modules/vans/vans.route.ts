import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { getCurrentLoad, getPendingRequests, getTrips } from './vans.controller.js';

const router = Router();

router.use(authenticate);
router.use(authorize(UserRole.VAN_DRIVER, UserRole.STS_MANAGER, UserRole.AREA_HEAD, UserRole.MAYOR));

router.get('/current-load', getCurrentLoad);
router.get('/pending-requests', getPendingRequests);
router.get('/trips', getTrips);

export default router;
