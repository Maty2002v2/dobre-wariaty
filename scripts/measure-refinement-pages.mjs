import { chromium } from '@playwright/test';
import { log } from 'node:console';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { argv } from 'node:process';
const phase = argv[2] || 'after';
const output = 'docs/assets/screenshots/etap-01d1-1';
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after');
if (phase === 'before' && existsSync(`${output}/before-measurements.json`))
  throw new Error('Baseline already captured; historical measurements are protected');
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const metrics = [];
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
  for (const route of ['ranking', 'wyzwanie', '']) {
    await page.goto(`http://127.0.0.1:5173/${route}?podglad=uzytkownik`);
    await page.locator('h1').waitFor();
    await page.locator('img').evaluateAll(async (imgs) => {
      await Promise.all(
        imgs.map(async (img) => {
          img.loading = 'eager';
          await img.decode();
        }),
      );
      await globalThis.document.fonts.ready;
    });
    await page.screenshot({
      path: `${output}/${phase}-${route || 'home'}-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    metrics.push({
      phase,
      route: route || 'home',
      width,
      ...(await page.evaluate(() => ({
        height: globalThis.document.documentElement.scrollHeight,
        main: globalThis.document.querySelector('main').getBoundingClientRect().height,
        overflow: globalThis.document.documentElement.scrollWidth - globalThis.innerWidth,
      }))),
    });
  }
  await page.close();
}
await browser.close();
await writeFile(`${output}/${phase}-measurements.json`, JSON.stringify(metrics, null, 2) + '\n');
log(metrics);
