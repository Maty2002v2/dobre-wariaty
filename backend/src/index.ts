import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { API_PREFIX } from '@dobre-wariaty/shared';
import type { WorkerEnv } from './config/env';
import { handleError, notFound } from './middleware/errors';
import { requestContext } from './middleware/request-context';
import { healthRoutes } from './routes/health';

export function createApp() {
  const app = new Hono<WorkerEnv>();
  app.use('*', requestContext);
  app.use('*', secureHeaders());
  app.route(API_PREFIX, healthRoutes);
  app.notFound(notFound);
  app.onError(handleError);
  return app;
}

export default createApp();
