import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import { assignComplaint, createComplaint, getComplaints, updateComplaintStatus } from './complaints.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', getComplaints);
router.post('/', createComplaint);
router.post(
  '/:id/assign',
  authorize(UserRole.MAYOR, UserRole.AREA_HEAD),
  assignComplaint,
);
router.patch(
  '/:id/status',
  authorize(UserRole.MAYOR, UserRole.AREA_HEAD, UserRole.STS_MANAGER),
  updateComplaintStatus,
);

export default router;
