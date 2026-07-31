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
    manualVan: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    pickupRequest: {
      findMany: vi.fn(),
    },
    vanTrip: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

describe('Vans Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const driverToken = jwt.sign(
    { id: 'driver-1', email: 'driver@wasteflow.bd', role: 'VAN_DRIVER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'driver-1',
      role: 'VAN_DRIVER',
      isActive: true,
      assignedVan: {
        id: 'van-101',
        vanNo: 'VAN-01',
        maxLoadKg: 200,
        currentLoad: 50,
        tripCount: 0,
        status: 'IDLE',
        areaId: 'area-1',
        stsId: 'sts-1',
        area: { name: 'Dhanmondi Zone A' },
        sts: { name: 'Dhanmondi STS' },
      },
    });
  });

  it('should fetch current van load and capacity metrics', async () => {
    const res = await request(app)
      .get('/api/v1/vans/current-load')
      .set('Authorization', `Bearer ${driverToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.vanNo).toBe('VAN-01');
    expect(res.body.data.maxLoadKg).toBe(200);
    expect(res.body.data.currentLoadKg).toBe(50);
    expect(res.body.data.remainingCapacityKg).toBe(150);
  });

  it('should start a pedal van trip successfully', async () => {
    (prisma.vanTrip.findFirst as any).mockResolvedValue(null);
    (prisma.vanTrip.create as any).mockResolvedValue({
      id: 'trip-1',
      vanId: 'van-101',
      stsId: 'sts-1',
      status: 'COLLECTING',
    });

    const res = await request(app)
      .post('/api/v1/vans/start-trip')
      .set('Authorization', `Bearer ${driverToken}`);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('COLLECTING');
  });

  it('should reject a 3rd trip request per day with VAN_TRIP_LIMIT_REACHED (Max 2 trips/day limit)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'driver-1',
      role: 'VAN_DRIVER',
      isActive: true,
      assignedVan: {
        id: 'van-101',
        maxLoadKg: 200,
        currentLoad: 0,
        tripCount: 2, // Already completed 2 trips today
        status: 'IDLE',
      },
    });

    const res = await request(app)
      .post('/api/v1/vans/start-trip')
      .set('Authorization', `Bearer ${driverToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VAN_TRIP_LIMIT_REACHED');
  });

  it('should reject van load update when load exceeds maximum capacity (VAN_CAPACITY_EXCEEDED)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'driver-1',
      role: 'VAN_DRIVER',
      isActive: true,
      assignedVan: {
        id: 'van-101',
        maxLoadKg: 200,
        currentLoad: 180,
        status: 'COLLECTING',
      },
    });

    const res = await request(app)
      .patch('/api/v1/vans/load')
      .set('Authorization', `Bearer ${driverToken}`)
      .send({ additionalKg: 50 }); // 180 + 50 = 230kg > 200kg

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VAN_CAPACITY_EXCEEDED');
  });
});
