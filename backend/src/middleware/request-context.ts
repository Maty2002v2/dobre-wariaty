import { createMiddleware } from 'hono/factory';
import type { WorkerEnv } from '../config/env';

export const requestContext = createMiddleware<WorkerEnv>(async (context, next) => {
  const requestId = crypto.randomUUID();
  const started = Date.now();
  context.set('requestId', requestId);
  context.header('X-Request-Id', requestId);
  context.header('Cache-Control', 'no-store');
  await next();

  const level = context.env?.LOG_LEVEL ?? 'info';
  const failed = context.res.status >= 500;
  if (level !== 'silent' && (level === 'info' || failed)) {
    // Deliberately omit URL, headers, body and exception details.
    const entry = JSON.stringify({
      level: failed ? 'error' : 'info',
      event: 'request',
      requestId,
      method: context.req.method,
      status: context.res.status,
      durationMs: Date.now() - started,
    });
    if (failed) console.error(entry);
    else console.info(entry);
  }
});
