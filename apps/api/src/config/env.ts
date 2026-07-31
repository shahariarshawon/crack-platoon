import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

// Load .env from workspace root and apps/api directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'apps/api/.env') });

const DEV_JWT_ACCESS_SECRET = 'wasteflow_dev_jwt_access_secret_32chars';
const DEV_JWT_REFRESH_SECRET = 'wasteflow_dev_jwt_refresh_secret_32chars';
const DEV_HOUSE_QR_HMAC_SECRET = 'wasteflow_dev_house_qr_hmac_secret_32chars';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().default(4000),
    ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
    FRONTEND_URL: z.string().default('http://localhost:3000'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    DIRECT_URL: z.string().min(1, 'DIRECT_URL is required'),
    JWT_ACCESS_SECRET: z
      .string()
      .min(16, 'JWT_ACCESS_SECRET must be at least 16 characters')
      .default(DEV_JWT_ACCESS_SECRET),
    JWT_REFRESH_SECRET: z
      .string()
      .min(16, 'JWT_REFRESH_SECRET must be at least 16 characters')
      .default(DEV_JWT_REFRESH_SECRET),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    HOUSE_QR_HMAC_SECRET: z
      .string()
      .min(16, 'HOUSE_QR_HMAC_SECRET must be at least 16 characters')
      .default(DEV_HOUSE_QR_HMAC_SECRET),
    OPENROUTESERVICE_API_KEY: z.string().default('mock-ors-key'),
    GEMINI_API_KEY: z.string().default('mock-gemini-key'),
    GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
    ENABLE_SOCKET_NOTIFICATIONS: z
      .string()
      .transform((val) => val === 'true')
      .default('true'),
    ENABLE_FCM_PUSH: z
      .string()
      .transform((val) => val === 'true')
      .default('false'),
    FIREBASE_PROJECT_ID: z.string().optional(),
    FIREBASE_CLIENT_EMAIL: z.string().optional(),
    FIREBASE_PRIVATE_KEY: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.ENABLE_FCM_PUSH) {
        return !!(data.FIREBASE_PROJECT_ID && data.FIREBASE_CLIENT_EMAIL && data.FIREBASE_PRIVATE_KEY);
      }
      return true;
    },
    {
      message:
        'Firebase credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are required when ENABLE_FCM_PUSH is true',
      path: ['FIREBASE_PROJECT_ID'],
    }
  );

export const env = envSchema.parse(process.env);
