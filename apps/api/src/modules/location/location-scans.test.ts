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
    house: {
      findFirst: vi.fn(),
    },
    locationPing: {
      create: vi.fn(),
    },
    wasteScan: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock('../../integrations/openrouteservice/openrouteservice.service.js', () => ({
  OpenRouteService: {
    geocode: vi.fn().mockResolvedValue([
      { name: 'Dhanmondi Lake', latitude: 23.7461, longitude: 90.3742 },
    ]),
    reverseGeocode: vi.fn().mockResolvedValue({
      label: 'Road 32, Dhanmondi, Dhaka',
      latitude: 23.7461,
      longitude: 90.3742,
    }),
    getDirections: vi.fn().mockResolvedValue({
      distanceMeters: 2500,
      durationSeconds: 600,
      geometry: 'geojson_polyline_string',
    }),
  },
}));

describe('Location and AI Waste Scans Integration Tests', () => {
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

  it('should geocode address query using OpenRouteService', async () => {
    const res = await request(app)
      .post('/api/v1/location/geocode')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ text: 'Dhanmondi Lake' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].name).toBe('Dhanmondi Lake');
  });

  it('should save driver location ping', async () => {
    (prisma.locationPing.create as any).mockResolvedValue({
      id: 'ping-1',
      latitude: 23.7461,
      longitude: 90.3742,
      capturedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/location/ping')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ latitude: 23.7461, longitude: 90.3742, accuracy: 10 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should fetch AI scan history for user', async () => {
    (prisma.wasteScan.findMany as any).mockResolvedValue([
      {
        id: 'scan-1',
        houseId: 'house-1',
        scannedById: 'user-1',
        detectedWasteType: 'ORGANIC',
        confidence: 0.95,
        createdAt: new Date(),
      },
    ]);

    const res = await request(app)
      .get('/api/v1/waste-scans')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].detectedWasteType).toBe('ORGANIC');
  });
});
