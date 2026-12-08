import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import type { Bindings } from '../src/config/env';

let platform: Awaited<ReturnType<typeof getPlatformProxy<Bindings>>>;

beforeAll(async () => {
  platform = await getPlatformProxy<Bindings>({
    configPath: resolve('backend/wrangler.jsonc'),
    persist: false,
    remoteBindings: false,
  });
});
afterAll(async () => {
  await platform?.dispose();
});

describe('local Cloudflare bindings', () => {
  it('executes SELECT 1 on local D1', async () => {
    const row = await platform.env.DB.prepare('SELECT 1 AS value').first<{ value: number }>();
    expect(row).toEqual({ value: 1 });
  });

  it('writes, reads and deletes a temporary object in local R2', async () => {
    const key = `integration/${crypto.randomUUID()}.txt`;
    try {
      await platform.env.STORAGE.put(key, 'local binding test');
      const object = await platform.env.STORAGE.get(key);
      expect(await object?.text()).toBe('local binding test');
    } finally {
      await platform.env.STORAGE.delete(key);
    }
    expect(await platform.env.STORAGE.get(key)).toBeNull();
  });
});
