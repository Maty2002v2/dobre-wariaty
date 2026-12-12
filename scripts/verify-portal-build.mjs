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
  for (const path of [
    '/',
    '/ustawienia',
    '/profil',
    '/design-system',
    '/ranking',
    '/wyzwanie',
    '/spolecznosc/demo-user',
    '/dev/wyzwanie',
  ]) {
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
    await expect(page.getByTestId('challenge-admin')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Symuluj synchronizację' })).toHaveCount(0);
    await expect(
      page.locator('.community-preview, #prywatnosc, .trophy-grid li, .ranking-list li'),
    ).toHaveCount(0);
    if (['/ranking', '/wyzwanie', '/spolecznosc/demo-user'].includes(path)) {
      await expect(page.locator('main')).toContainText('Brak danych');
      await expect(page.locator('main')).not.toContainText('Wariat01');
      await expect(page.locator('main')).not.toContainText('AniaNaSzlaku');
    }
    if (path === '/wyzwanie') {
      await expect(page.getByTestId('today-training')).toHaveCount(0);
      await expect(page.getByTestId('simulator-disclosure')).not.toHaveAttribute('open');
      await page.getByTestId('simulator-disclosure').locator('summary').first().click();
      await expect(page.locator('#symulator')).toContainText('4 941');
      await page.getByRole('button', { name: '2 lata', exact: true }).click();
      await expect(page.locator('#symulator')).toContainText('53 + 53');
    }
    if (path === '/dev/wyzwanie') await expect(page.locator('main')).toContainText('404');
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
    'PASS: production preview stays guest on eight routes, excludes admin route/mutations and fake rankings/profiles, retains the mathematical simulator; no demo controls, credentials or mutations; appearance survives reload; 11 home areas, 8 honest public empty sections and decoded landscapes in all four appearances; no demo claim even with URL parameters.',
  );
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.httpServer.close((error) => (error ? reject(error) : resolve())),
  );
}
