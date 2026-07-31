import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import {
  dispatchTruck,
  getDriverHours,
  getTruckRecommendations,
  getTrucks,
  recordTruckLoading,
  updateTruckStatus,
} from './trucks.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', getTrucks);
router.get('/recommendations', getTruckRecommendations);
router.get('/driver-hours/:driverId', getDriverHours);
router.post(
  '/:truckId/dispatch',
  authorize(UserRole.LANDFILL_MANAGER, UserRole.MAYOR),
  dispatchTruck,
);
router.patch(
  '/:truckId/status',
  authorize(UserRole.LANDFILL_MANAGER, UserRole.TRUCK_DRIVER, UserRole.MAYOR),
  updateTruckStatus,
);
router.post(
  '/:truckId/loading',
  authorize(UserRole.STS_MANAGER, UserRole.LANDFILL_MANAGER),
  recordTruckLoading,
);

export default router;
