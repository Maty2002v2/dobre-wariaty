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
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.request().resourceType() === 'image')
      errors.push(response.url());
  });
  const mutations = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.method() !== 'GET' || request.headers()['authorization'])
      mutations.push(request.url());
  });
  for (const path of ['/', '/ustawienia', '/profil', '/design-system']) {
    await page.goto(`http://127.0.0.1:4173${path}?podglad=uzytkownik&scenariusz=claimed`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page.getByTestId('portal-header').getByRole('link', { name: 'Zaloguj', exact: true }),
    ).toHaveCount(1);
    await expect(page.getByRole('button', { name: /Menu użytkownika/ })).toHaveCount(0);
    await expect(page.getByLabel('Podgląd deweloperski — fikcyjne dane')).toHaveCount(0);
    await expect(
      page.getByText('Scenariusze strony głównej — narzędzia deweloperskie', { exact: true }),
    ).toHaveCount(0);
    if (path === '/') {
      await expect(page.locator('[data-home-section]')).toHaveCount(11);
      await expect(page.locator('.home-state')).toHaveCount(8);
      await expect(page.locator('[data-home-section="ranking"] [data-user-id]')).toHaveCount(0);
      await expect(
        page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }),
      ).toHaveCount(0);
      await expect(page.getByTestId('portal-header')).not.toContainText('1 422');
      await expect(page.locator('main')).not.toContainText('AniaNaSzlaku');
      await expect(page.locator('main')).not.toContainText('3100');
      await page.getByRole('button', { name: 'Dołącz po swoje PS' }).click();
      await expect(page.getByRole('dialog')).toContainText('Konta nie są jeszcze dostępne');
      await page.keyboard.press('Escape');
    }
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
  for (const skin of ['adventure', 'gaming'])
    for (const theme of ['light', 'dark']) {
      await page.goto('http://127.0.0.1:4173/ustawienia?podglad=uzytkownik&scenariusz=standard');
      await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption(skin);
      await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption(theme);
      await page.goto('http://127.0.0.1:4173/?podglad=uzytkownik&scenariusz=claimed');
      await expect(page.locator('[data-home-section]')).toHaveCount(11);
      await expect(page.locator('.home-state')).toHaveCount(8);
      const expected =
        skin === 'gaming'
          ? `gaming-landscape-${theme}`
          : `landscape-${theme === 'light' ? 'day' : 'night'}`;
      await expect(page.locator('[data-home-section="hero"] img.is-visible')).toHaveAttribute(
        'src',
        new RegExp(expected),
      );
      await page.locator('img').evaluateAll(async (images) => {
        await Promise.all(
          images.map(async (node) => {
            node.loading = 'eager';
            await node.decode();
          }),
        );
      });
      await expect(page.getByRole('button', { name: /Menu użytkownika/ })).toHaveCount(0);
    }
  expect(errors).toEqual([]);
  expect(mutations).toEqual([]);
  log(
    'PASS: production preview stays guest on four routes; no demo controls, credentials or mutations; appearance survives reload; 11 home areas, 8 honest public empty sections and decoded landscapes in all four appearances; no demo claim even with URL parameters.',
  );
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.httpServer.close((error) => (error ? reject(error) : resolve())),
  );
}
