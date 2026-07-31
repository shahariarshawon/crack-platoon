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
    truckTrip: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    landfillWasteEntry: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    truck: {
      update: vi.fn(),
    },
    landfill: {
      update: vi.fn(),
      findFirst: vi.fn(),
    },
    sTS: {
      update: vi.fn(),
    },
    truckDriverHours: {
      create: vi.fn(),
    },
    wasteDiscrepancy: {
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
    publishToTruck: vi.fn(),
    publishToLandfill: vi.fn(),
    publishToSTS: vi.fn(),
    publishToRole: vi.fn(),
    publishToArea: vi.fn(),
  },
}));

describe('Landfills Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const landfillManagerToken = jwt.sign(
    { id: 'landfill-mgr-1', email: 'matuail@landfill.bd', role: 'LANDFILL_MANAGER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'landfill-mgr-1',
      role: 'LANDFILL_MANAGER',
      isActive: true,
      landfillId: 'landfill-1',
    });
  });

  it('should receive truck waste at landfill and complete trip', async () => {
    (prisma.truckTrip.findFirst as any).mockResolvedValue({
      id: 'trip-101',
      landfillId: 'landfill-1',
      stsId: 'sts-1',
      truckId: 'truck-1',
      loadedKg: 5000,
      status: 'RETURNING_TO_LANDFILL',
      createdAt: new Date(),
      truck: { truckNo: 'TRUCK-101', capacityKg: 10000, driverId: 'driver-1' },
      sts: { id: 'sts-1', name: 'Mirpur STS', code: 'STS-02', areaId: 'area-1', currentWaste: 8000, capacityKg: 50000 },
      landfill: { name: 'Matuail Regional Landfill' },
    });

    (prisma.landfillWasteEntry.create as any).mockResolvedValue({ id: 'entry-1', netWeight: 4950 });
    (prisma.truckTrip.update as any).mockResolvedValue({ id: 'trip-101', status: 'COMPLETED' });
    (prisma.truck.update as any).mockResolvedValue({ id: 'truck-1', status: 'IDLE', currentLoad: 0, updatedAt: new Date() });
    (prisma.landfill.update as any).mockResolvedValue({ id: 'landfill-1', currentWaste: 104950 });
    (prisma.sTS.update as any).mockResolvedValue({ id: 'sts-1', currentWaste: 3000, capacityKg: 50000, updatedAt: new Date() });

    const res = await request(app)
      .post('/api/v1/landfills/landfill-1/receive-truck')
      .set('Authorization', `Bearer ${landfillManagerToken}`)
      .send({ truckTripId: 'trip-101', actualReceivedAmount: 4950 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject duplicate receiving when trip is already COMPLETED (DUPLICATE_RESOURCE)', async () => {
    (prisma.truckTrip.findFirst as any).mockResolvedValue({
      id: 'trip-101',
      status: 'COMPLETED', // Already received
    });

    const res = await request(app)
      .post('/api/v1/landfills/landfill-1/receive-truck')
      .set('Authorization', `Bearer ${landfillManagerToken}`)
      .send({ truckTripId: 'trip-101', actualReceivedAmount: 4950 });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('DUPLICATE_RESOURCE');
  });
});
