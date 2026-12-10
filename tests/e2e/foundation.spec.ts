import { expect, test } from '@playwright/test';

test('home connects to the real backend through the Vite proxy', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = page.waitForResponse((response) => response.url().endsWith('/api/v1/health'));
  await page.goto('/design-system/fundament');
  expect((await response).status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Każdego dnia o krok dalej');
  await expect(page.getByRole('status')).toContainText('Backend działa poprawnie');
  await expect(page.getByRole('link', { name: 'Dobre Wariaty' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('theme choice survives reload, including system preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/design-system/fundament');
  const choice = page.getByLabel('Motyw');
  await expect(choice).toHaveValue('solar');
  await choice.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(choice).toHaveValue('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await choice.selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await choice.selectOption('system');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(choice).toHaveValue('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('both themes fit the viewport without horizontal scrolling', async ({ page }, testInfo) => {
  await page.goto('/design-system/fundament');
  await expect(page.getByRole('status')).toContainText('Backend działa poprawnie');
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Motyw').selectOption(theme);
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      content: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
    if (testInfo.project.name === 'mobile-chromium') expect(dimensions.viewport).toBe(390);
    await page.screenshot({ path: testInfo.outputPath(`${theme}.png`), fullPage: true });
  }
});

test('API failure is visible and retry recovers', async ({ page }) => {
  await page.route('**/api/v1/health', (route) => route.fulfill({ status: 503, body: '{}' }));
  await page.goto('/design-system/fundament');
  await expect(page.getByRole('status')).toContainText('Nie udało się połączyć');
  await page.unroute('**/api/v1/health');
  await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
  await expect(page.getByRole('status')).toContainText('Backend działa poprawnie');
});

test('unknown frontend route displays 404 and returns home', async ({ page }) => {
  await page.goto('/nie-ma-takiej-strony');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ta ścieżka prowadzi donikąd');
  await page.getByRole('link', { name: 'Wróć na stronę główną' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Każdego dnia o krok dalej');
});

test('keyboard can skip navigation and operate the theme control', async ({ page }) => {
  await page.goto('/design-system/fundament');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByLabel('Motyw').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Motyw')).toHaveValue('light');
});

test('reduced motion disables the loading animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/v1/health', () => {});
  await page.goto('/design-system/fundament');
  await expect(page.getByRole('status')).toContainText('Sprawdzanie połączenia');
  await expect(page.locator('.loading-icon')).toHaveCSS('animation-name', 'none');
});
