import { Router } from 'express';
import prisma from '../db/prisma.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const record = await prisma.healthCheck.create({
      data: {
        status: 'ok',
      },
    });

    const count = await prisma.healthCheck.count();

    res.status(200).json({
      success: true,
      message: 'Smart Waste API is running and connected to Neon Database',
      database: {
        connected: true,
        testRecordId: record.id,
        totalHealthChecks: count,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
