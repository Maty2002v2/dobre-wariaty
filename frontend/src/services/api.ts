import { HEALTH_PATH, healthResponseSchema, type HealthResponse } from '@dobre-wariaty/shared';

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const timeout = AbortSignal.timeout(8000);
  const response = await fetch(HEALTH_PATH, {
    headers: { Accept: 'application/json' },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error('API is unavailable');
  return healthResponseSchema.parse(await response.json());
}
