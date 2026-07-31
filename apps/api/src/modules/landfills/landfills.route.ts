import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { getReceivingHistory, receiveTruck } from './landfills.controller.js';

const router = Router();

router.use(authenticate);

router.get('/receiving', getReceivingHistory);
router.post(
  '/:landfillId/receive-truck',
  authorize(UserRole.LANDFILL_MANAGER, UserRole.MAYOR),
  receiveTruck,
);

export default router;
