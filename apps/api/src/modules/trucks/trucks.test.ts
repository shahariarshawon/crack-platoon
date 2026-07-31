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
    truck: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    truckRequest: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    truckTrip: {
      create: vi.fn(),
    },
    landfill: {
      findFirst: vi.fn(),
    },
    truckDriverHours: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

vi.mock('../../realtime/realtime-publisher.js', () => ({
  RealtimePublisher: {
    publishToSTS: vi.fn(),
    publishToLandfill: vi.fn(),
    publishToTruck: vi.fn(),
    publishToRole: vi.fn(),
  },
}));

vi.mock('../../services/notification.service.js', () => ({
  NotificationService: {
    createNotification: vi.fn(),
  },
}));

describe('Trucks Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const landfillManagerToken = jwt.sign(
    { id: 'mgr-1', email: 'manager@landfill.bd', role: 'LANDFILL_MANAGER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'mgr-1',
      role: 'LANDFILL_MANAGER',
      isActive: true,
    });
  });

  it('should fetch list of motorized trucks with dynamic status and driver hours', async () => {
    (prisma.truck.findMany as any).mockResolvedValue([
      {
        id: 'truck-1',
        truckNo: 'TRUCK-101',
        capacityKg: 7000,
        currentLoad: 0,
        status: 'IDLE',
        driverId: 'driver-2',
        driver: { name: 'Karim Driver' },
        landfill: { name: 'Matuail Landfill' },
      },
    ]);
    (prisma.truckDriverHours.aggregate as any).mockResolvedValue({
      _sum: { totalHours: 4.5 },
    });

    const res = await request(app)
      .get('/api/v1/trucks')
      .set('Authorization', `Bearer ${landfillManagerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].truckNo).toBe('TRUCK-101');
    expect(res.body.data[0].drivingHoursUsed).toBe(4.5);
    expect(res.body.data[0].remainingDrivingHours).toBe(3.5);
  });

  it('should dispatch truck successfully when idle and within limits', async () => {
    (prisma.truck.findUnique as any).mockResolvedValue({
      id: 'truck-1',
      truckNo: 'TRUCK-101',
      capacityKg: 10000,
      currentLoad: 0,
      status: 'IDLE',
      driverId: 'driver-2',
    });

    (prisma.truckDriverHours.aggregate as any).mockResolvedValue({
      _sum: { totalHours: 3 }, // 3 hours < 8 hours limit
    });

    (prisma.truckRequest.findUnique as any).mockResolvedValue({
      id: 'req-1',
      stsId: 'sts-1',
      requestedKg: 5000,
      sts: { name: 'Mirpur STS' },
    });

    (prisma.landfill.findFirst as any).mockResolvedValue({ id: 'landfill-1', name: 'Matuail Landfill' });

    (prisma.truckTrip.create as any).mockResolvedValue({ id: 'trip-1', status: 'ASSIGNED' });
    (prisma.truck.update as any).mockResolvedValue({ id: 'truck-1', status: 'TRANSITING', currentLoad: 5000, updatedAt: new Date() });
    (prisma.truckRequest.update as any).mockResolvedValue({ id: 'req-1', status: 'DISPATCHED', createdAt: new Date() });

    const res = await request(app)
      .post('/api/v1/trucks/truck-1/dispatch')
      .set('Authorization', `Bearer ${landfillManagerToken}`)
      .send({ truckRequestId: 'req-1' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject dispatch when driver daily 8-hour limit is exceeded (DRIVER_HOUR_LIMIT_EXCEEDED)', async () => {
    (prisma.truck.findUnique as any).mockResolvedValue({
      id: 'truck-1',
      truckNo: 'TRUCK-101',
      capacityKg: 10000,
      currentLoad: 0,
      status: 'IDLE',
      driverId: 'driver-2',
    });

    (prisma.truckDriverHours.aggregate as any).mockResolvedValue({
      _sum: { totalHours: 8.5 }, // 8.5 hours >= 8 hours limit
    });

    const res = await request(app)
      .post('/api/v1/trucks/truck-1/dispatch')
      .set('Authorization', `Bearer ${landfillManagerToken}`)
      .send({ truckRequestId: 'req-1' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('DRIVER_HOUR_LIMIT_EXCEEDED');
  });

  it('should reject dispatch when requested load exceeds truck capacity (TRUCK_CAPACITY_EXCEEDED)', async () => {
    (prisma.truck.findUnique as any).mockResolvedValue({
      id: 'truck-1',
      truckNo: 'TRUCK-101',
      capacityKg: 5000, // Capacity 5,000 kg
      currentLoad: 0,
      status: 'IDLE',
      driverId: 'driver-2',
    });

    (prisma.truckDriverHours.aggregate as any).mockResolvedValue({ _sum: { totalHours: 2 } });

    (prisma.truckRequest.findUnique as any).mockResolvedValue({
      id: 'req-1',
      stsId: 'sts-1',
      requestedKg: 8000, // 8,000 kg > 5,000 kg capacity
      sts: { name: 'Mirpur STS' },
    });

    const res = await request(app)
      .post('/api/v1/trucks/truck-1/dispatch')
      .set('Authorization', `Bearer ${landfillManagerToken}`)
      .send({ truckRequestId: 'req-1' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('TRUCK_CAPACITY_EXCEEDED');
  });
});
