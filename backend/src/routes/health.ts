import { Hono } from 'hono';
import { API_SERVICE, type HealthResponse } from '@dobre-wariaty/shared';
import type { WorkerEnv } from '../config/env';

export const healthRoutes = new Hono<WorkerEnv>();
healthRoutes.get('/health', (context) =>
  context.json({ status: 'ok', service: API_SERVICE } satisfies HealthResponse),
);
