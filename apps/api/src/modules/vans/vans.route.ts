import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import {
  getCurrentLoad,
  getCurrentTrip,
  getPendingRequests,
  getTrips,
  startTrip,
  updateVanLoad,
  updateVanStatus,
} from './vans.controller.js';

const router = Router();

router.use(authenticate);
router.use(authorize(UserRole.VAN_DRIVER, UserRole.STS_MANAGER, UserRole.AREA_HEAD, UserRole.MAYOR));

router.get('/current-load', getCurrentLoad);
router.get('/pending-requests', getPendingRequests);
router.get('/trips', getTrips);
router.get('/current-trip', authorize(UserRole.VAN_DRIVER), getCurrentTrip);
router.post('/start-trip', authorize(UserRole.VAN_DRIVER), startTrip);
router.post('/trips/start', authorize(UserRole.VAN_DRIVER), startTrip);
router.patch('/status', authorize(UserRole.VAN_DRIVER), updateVanStatus);
router.patch('/load', authorize(UserRole.VAN_DRIVER), updateVanLoad);

export default router;
