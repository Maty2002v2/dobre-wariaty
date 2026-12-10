import { log } from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { preview } from 'vite';
import { chromium, expect } from '@playwright/test';

// Run after npm run build. A local preview of the actual bundle, never a deployment.
const server = await preview({
  root: fileURLToPath(new URL('../frontend', import.meta.url)),
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, open: false },
});
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  const mutations = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.method() !== 'GET' || request.headers()['authorization'])
      mutations.push(request.url());
  });
  for (const path of ['/', '/ustawienia', '/profil', '/design-system']) {
    await page.goto(`http://127.0.0.1:4173${path}?podglad=uzytkownik`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page.getByTestId('portal-header').getByRole('link', { name: 'Zaloguj', exact: true }),
    ).toHaveCount(1);
    await expect(page.getByRole('button', { name: /Menu użytkownika/ })).toHaveCount(0);
    await expect(page.getByLabel('Podgląd deweloperski — fikcyjne dane')).toHaveCount(0);
    if (path === '/profil')
      await expect(
        page.getByRole('heading', { name: 'Twoje miejsce w społeczności' }),
      ).toBeVisible();
  }
  await page.goto('http://127.0.0.1:4173/ustawienia?podglad=uzytkownik');
  await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption('gaming');
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption('dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'gaming');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
  expect(mutations).toEqual([]);
  log(
    'PASS: production preview stays guest on four routes; no demo controls, credentials or mutations; appearance survives reload.',
  );
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.httpServer.close((error) => (error ? reject(error) : resolve())),
  );
}
