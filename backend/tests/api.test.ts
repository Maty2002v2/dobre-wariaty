import { afterEach, describe, expect, it, vi } from 'vitest';
import { HTTPException } from 'hono/http-exception';
import {
  API_SERVICE,
  HEALTH_PATH,
  apiErrorSchema,
  healthResponseSchema,
} from '@dobre-wariaty/shared';
import { createApp } from '../src/index';

afterEach(() => vi.restoreAllMocks());

describe('public API', () => {
  it('returns the minimal health contract without infrastructure details', async () => {
    const response = await createApp().request(HEALTH_PATH);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(
      healthResponseSchema.parse({ status: 'ok', service: API_SERVICE }),
    );
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.has('Access-Control-Allow-Origin')).toBe(false);
  });

  it('uses the consistent 404 error format and correlates the response ID', async () => {
    const response = await createApp().request('/api/v1/missing');
    expect(response.status).toBe(404);
    const body = apiErrorSchema.parse(await response.json());
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.requestId).toBe(response.headers.get('X-Request-Id'));
  });

  it('does not expose test bindings as public endpoints', async () => {
    const app = createApp();
    for (const path of ['/api/v1/d1', '/api/v1/r2', '/api/health']) {
      expect((await app.request(path)).status).toBe(404);
    }
  });

  it('handles exceptions without leaking internal details to response or logs', async () => {
    const logs = vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = createApp();
    // This route only exists in the test instance, never in the exported Worker.
    app.get('/test-failure', () => {
      throw new Error('secret-internal-value');
    });
    const response = await app.request('/test-failure?token=secret-query', {
      headers: { Authorization: 'secret-header' },
    });
    expect(response.status).toBe(500);
    const body = apiErrorSchema.parse(await response.json());
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(logs).toHaveBeenCalledOnce();
    expect(JSON.stringify(logs.mock.calls)).not.toContain('secret');
    expect(JSON.parse(String(logs.mock.calls[0]?.[0]))).toMatchObject({
      status: 500,
      requestId: body.error.requestId,
    });
  });

  it('normalizes HTTP exceptions without exposing their message', async () => {
    const app = createApp();
    app.get('/test-http-error', () => {
      throw new HTTPException(400, { message: 'private-validation-detail' });
    });
    const response = await app.request('/test-http-error');
    expect(response.status).toBe(400);
    const body = apiErrorSchema.parse(await response.json());
    expect(body.error.code).toBe('HTTP_ERROR');
    expect(body.error.message).not.toContain('private');
  });
});
