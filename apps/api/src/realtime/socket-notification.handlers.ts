import type { Socket } from 'socket.io';
import { z } from 'zod';
import { ClientEventNames } from '@smart-waste/shared';
import prisma from '../db/prisma.js';
import type { AuthenticatedSocketUser } from './socket-auth.middleware.js';

const acknowledgeSchema = z.object({
  notificationId: z.string(),
});

export function registerSocketNotificationHandlers(socket: Socket) {
  const user = socket.data.user as AuthenticatedSocketUser | undefined;

  socket.on(ClientEventNames.NOTIFICATION_ACKNOWLEDGE, async (payload: unknown, ack?: (res: any) => void) => {
    try {
      const parsed = acknowledgeSchema.safeParse(payload);
      if (!parsed.success || !user?.id) {
        if (ack) ack({ success: false, code: 'INVALID_PAYLOAD' });
        return;
      }

      await prisma.notification.updateMany({
        where: {
          id: parsed.data.notificationId,
          userId: user.id,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      if (ack) ack({ success: true });
    } catch {
      if (ack) ack({ success: false, code: 'SERVER_ERROR' });
    }
  });

  socket.on(ClientEventNames.CONNECTION_PING, (_payload: unknown, ack?: (res: any) => void) => {
    if (ack) ack({ pong: true, timestamp: new Date().toISOString() });
  });
}
