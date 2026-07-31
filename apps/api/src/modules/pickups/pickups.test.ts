import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    house: {
      findFirst: vi.fn(),
    },
    pickupRequest: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    notification: {
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    manualVan: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

vi.mock('../../realtime/realtime-publisher.js', () => ({
  RealtimePublisher: {
    publishToUser: vi.fn(),
    publishToHouse: vi.fn(),
    publishToVan: vi.fn(),
    publishToArea: vi.fn(),
    publishToRole: vi.fn(),
  },
}));

vi.mock('../../services/notification.service.js', () => ({
  NotificationService: {
    createNotification: vi.fn(),
  },
}));

describe('Pickups Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const ownerToken = jwt.sign(
    { id: 'owner-1', email: 'owner@example.com', role: 'HOUSE_OWNER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'owner-1',
      role: 'HOUSE_OWNER',
      isActive: true,
    });
  });

  it('should create a new pickup request successfully', async () => {
    (prisma.house.findFirst as any).mockResolvedValue({
      id: 'house-1',
      ownerId: 'owner-1',
      houseNo: 'H-101',
      areaId: 'area-1',
    });

    (prisma.pickupRequest.findFirst as any).mockResolvedValue(null); // No active pickup
    (prisma.pickupRequest.create as any).mockResolvedValue({
      id: 'pickup-1',
      houseId: 'house-1',
      requesterId: 'owner-1',
      wasteType: 'ORGANIC',
      estimatedKg: 5,
      status: 'PENDING',
      createdAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/pickups')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        wasteType: 'ORGANIC',
        estimatedAmount: 5,
      });

    if (res.status !== 201) {
      console.error('CREATE PICKUP ERROR RESPONSE:', JSON.stringify(res.body, null, 2));
    }

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('pickup-1');
  });

  it('should reject creation if active pickup request already exists for the house (409 Conflict)', async () => {
    (prisma.house.findFirst as any).mockResolvedValue({
      id: 'house-1',
      ownerId: 'owner-1',
      houseNo: 'H-101',
    });

    (prisma.pickupRequest.findFirst as any).mockResolvedValue({
      id: 'existing-pickup',
      houseId: 'house-1',
      status: 'PENDING',
    });

    const res = await request(app)
      .post('/api/v1/pickups')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        wasteType: 'RECYCLABLE',
        estimatedAmount: 3,
      });

    if (res.status !== 409) {
      console.error('DUPLICATE PICKUP ERROR RESPONSE:', JSON.stringify(res.body, null, 2));
    }

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ACTIVE_PICKUP_EXISTS');
  });

  it('should list pickup requests for authenticated user', async () => {
    (prisma.pickupRequest.findMany as any).mockResolvedValue([
      { id: 'pickup-1', status: 'PENDING', wasteType: 'ORGANIC' },
    ]);

    const res = await request(app)
      .get('/api/v1/pickups')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
