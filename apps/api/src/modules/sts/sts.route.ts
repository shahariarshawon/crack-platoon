import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { createTruckRequest, getIncomingVans, getOverview, verifyVanWaste } from './sts.controller.js';

const router = Router();

router.use(authenticate);

router.get('/overview', getOverview);
router.get('/incoming-vans', getIncomingVans);
router.post('/van-verifications', authorize(UserRole.STS_MANAGER), verifyVanWaste);
router.post('/:stsId/truck-requests', authorize(UserRole.STS_MANAGER), createTruckRequest);

export default router;
