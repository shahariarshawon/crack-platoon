import { z } from 'zod';

export const healthCheckQuerySchema = z.object({
  query: z
    .object({
      detail: z.enum(['true', 'false']).optional(),
    })
    .optional(),
});

export type HealthCheckQuery = z.infer<typeof healthCheckQuerySchema>;
