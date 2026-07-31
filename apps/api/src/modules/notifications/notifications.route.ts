import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
  registerPushDevice,
  unregisterPushDevice,
} from './notifications.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.post('/push-devices', registerPushDevice);
router.delete('/push-devices/:token', unregisterPushDevice);

export default router;
