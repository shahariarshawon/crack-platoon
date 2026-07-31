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
    complaint: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    complaintHistory: {
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

vi.mock('../../realtime/realtime-publisher.js', () => ({
  RealtimePublisher: {
    publishToUser: vi.fn(),
    publishToArea: vi.fn(),
    publishToRole: vi.fn(),
  },
}));

vi.mock('../../services/notification.service.js', () => ({
  NotificationService: {
    createNotification: vi.fn(),
  },
}));

describe('Complaints Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const citizenToken = jwt.sign(
    { id: 'citizen-1', email: 'citizen@example.com', role: 'HOUSE_OWNER' },
    secret,
    { expiresIn: '1h' }
  );
  const mayorToken = jwt.sign(
    { id: 'mayor-1', email: 'mayor@dncc.gov.bd', role: 'MAYOR' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockImplementation((query: any) => {
      if (query.where.id === 'citizen-1') {
        return Promise.resolve({ id: 'citizen-1', role: 'HOUSE_OWNER', isActive: true, areaId: 'area-1' });
      }
      if (query.where.id === 'mayor-1') {
        return Promise.resolve({ id: 'mayor-1', role: 'MAYOR', isActive: true });
      }
      return Promise.resolve({ id: query.where.id, name: 'Staff Member', role: 'VAN_DRIVER', isActive: true });
    });
  });

  it('should submit a citizen complaint successfully', async () => {
    (prisma.complaint.create as any).mockResolvedValue({
      id: 'comp-1',
      title: 'Issue: MISSED PICKUP',
      category: 'MISSED_PICKUP',
      description: 'Pedal van did not arrive today at house H-102',
      status: 'SUBMITTED',
      userId: 'citizen-1',
      areaId: 'area-1',
      updatedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        category: 'MISSED_PICKUP',
        description: 'Pedal van did not arrive today at house H-102',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('comp-1');
  });

  it('should allow Mayor/Area Head to assign a complaint', async () => {
    (prisma.complaint.findUnique as any).mockResolvedValue({
      id: 'comp-1',
      status: 'SUBMITTED',
    });
    (prisma.complaint.update as any).mockResolvedValue({
      id: 'comp-1',
      assignedToId: 'driver-1',
      status: 'ASSIGNED',
    });

    const res = await request(app)
      .post('/api/v1/complaints/comp-1/assign')
      .set('Authorization', `Bearer ${mayorToken}`)
      .send({ assignedToId: 'driver-1' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject invalid status transition directly from RESOLVED to SUBMITTED (INVALID_STATUS_TRANSITION)', async () => {
    (prisma.complaint.findUnique as any).mockResolvedValue({
      id: 'comp-1',
      status: 'RESOLVED', // Already resolved
      userId: 'citizen-1',
    });

    const res = await request(app)
      .patch('/api/v1/complaints/comp-1/status')
      .set('Authorization', `Bearer ${mayorToken}`)
      .send({ status: 'SUBMITTED', comment: 'Re-evaluating' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });
});
