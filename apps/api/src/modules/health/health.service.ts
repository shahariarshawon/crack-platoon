import prisma from '../../db/prisma.js';
import type { HealthCheckResponse } from './health.types.js';

export class HealthService {
  public async performHealthCheck(): Promise<HealthCheckResponse> {
    const record = await prisma.healthCheck.create({
      data: {
        status: 'ok',
      },
    });

    const totalHealthChecks = await prisma.healthCheck.count();

    return {
      connected: true,
      testRecordId: record.id,
      totalHealthChecks,
    };
  }
}

export const healthService = new HealthService();
