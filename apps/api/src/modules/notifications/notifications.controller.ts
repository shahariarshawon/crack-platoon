import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { notificationsService } from './notifications.service.js';

export const getNotifications = catchAsync(async (req: Request, res: Response) => {
  const result = await notificationsService.getNotifications(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Notifications fetched successfully',
    data: result,
  });
});

export const getUnreadCount = catchAsync(async (req: Request, res: Response) => {
  const result = await notificationsService.getUnreadCount(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Unread count fetched successfully',
    data: result,
  });
});

export const markAsRead = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  await notificationsService.markAsRead(req.user!.id, id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Notification marked as read',
  });
});

export const markAllAsRead = catchAsync(async (req: Request, res: Response) => {
  await notificationsService.markAllAsRead(req.user!.id);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'All notifications marked as read',
  });
});
