import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import {
  approveRewardTransaction,
  claimStreakBonus,
  getMyRewardAccount,
  getTransactions,
} from './rewards.controller.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMyRewardAccount);
router.get('/transactions', getTransactions);
router.post('/streak-bonus', claimStreakBonus);
router.post(
  '/transactions/:id/approve',
  authorize(UserRole.MAYOR, UserRole.AREA_HEAD),
  approveRewardTransaction,
);

export default router;
