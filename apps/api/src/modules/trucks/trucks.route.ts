import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { dispatchTruck, getTruckRecommendations, getTrucks } from './trucks.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', getTrucks);
router.get('/recommendations', getTruckRecommendations);
router.post(
  '/:truckId/dispatch',
  authorize(UserRole.LANDFILL_MANAGER, UserRole.MAYOR),
  dispatchTruck,
);

export default router;
