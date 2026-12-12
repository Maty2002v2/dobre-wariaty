import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { argv } from 'node:process';
const phase = argv[2] ?? 'after';
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after');
const dir = 'docs/assets/screenshots/etap-01d1-2';
if (phase === 'before' && existsSync(`${dir}/before-measurements.json`))
  throw new Error('Historical baseline is already captured');
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const measurements = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 1000 },
      reducedMotion: 'reduce',
    });
    await page.addInitScript(() =>
      globalThis.localStorage.setItem(
        'dw-appearance-v1',
        JSON.stringify({ version: 1, skin: 'adventure', theme: 'dark' }),
      ),
    );
    await page.goto('http://127.0.0.1:5173/wyzwanie?podglad=uzytkownik');
    await page.locator('.milestone-trail').waitFor();
    await page.locator('img').evaluateAll(async (images) => {
      await Promise.all(
        images.map(async (img) => {
          img.loading = 'eager';
          await img.decode();
        }),
      );
      await globalThis.document.fonts.ready;
    });
    const sizes = { width };
    for (const [name, selector] of [
      ['calendar', '#kalendarz'],
      ['legend', '.calendar-legend'],
      ['milestones', '.milestone-trail'],
    ]) {
      const element = page.locator(selector);
      await element.screenshot({
        path: `${dir}/${phase}-${name}-${width}.png`,
        animations: 'disabled',
      });
      sizes[name] = (await element.boundingBox()).height;
    }
    measurements.push(sizes);
    await page.close();
  }
  await writeFile(
    `${dir}/${phase}-measurements.json`,
    JSON.stringify(measurements, null, 2) + '\n',
  );
} finally {
  await browser.close();
}
