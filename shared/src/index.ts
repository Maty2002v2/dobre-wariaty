import { z } from 'zod';

export const API_PREFIX = '/api/v1';
export const API_SERVICE = 'dobre-wariaty-api';
export const HEALTH_PATH = `${API_PREFIX}/health`;

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal(API_SERVICE),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.enum(['NOT_FOUND', 'HTTP_ERROR', 'INTERNAL_ERROR']),
    message: z.string(),
    requestId: z.string().uuid(),
  }),
});
export type ApiErrorResponse = z.infer<typeof apiErrorSchema>;
