import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
    notification: {
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    pushDeviceToken: {
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

describe('Notifications Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const userToken = jwt.sign(
    { id: 'user-1', email: 'user@example.com', role: 'HOUSE_OWNER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-1', role: 'HOUSE_OWNER', isActive: true });
  });

  it('should fetch user notifications list', async () => {
    (prisma.notification.findMany as any).mockResolvedValue([
      { id: 'notif-1', title: 'Pickup Request Scheduled', isRead: false, createdAt: new Date() },
    ]);

    const res = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].id).toBe('notif-1');
  });

  it('should fetch unread notification count', async () => {
    (prisma.notification.count as any).mockResolvedValue(3);

    const res = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.count).toBe(3);
  });

  it('should mark all notifications as read', async () => {
    (prisma.notification.updateMany as any).mockResolvedValue({ count: 3 });

    const res = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
