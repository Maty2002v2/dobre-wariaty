import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const shots = 'test-results/stage-01d1-1-regression';
async function seed(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      'dw-appearance-v1',
      JSON.stringify({ version: 1, skin: 'adventure', theme: 'dark' }),
    ),
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
}
async function navigate(page: Page, name: string) {
  await page
    .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
    .getByRole('link', { name, exact: true })
    .click();
}
async function capture(page: Page, name: string) {
  await mkdir(shots, { recursive: true });
  await page.locator('img').evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (img) => {
        (img as HTMLImageElement).loading = 'eager';
        await (img as HTMLImageElement).decode();
      }),
    );
    await document.fonts.ready;
  });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true, animations: 'disabled' });
}
async function scenario(page: Page, value: string) {
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład wyzwania', { exact: true }).selectOption(value);
  await navigate(page, 'Wyzwanie TJM');
}
async function admin(page: Page) {
  await page.goto('/dev/wyzwanie?podglad=uzytkownik');
  await page.getByRole('button', { name: 'Włącz demonstrację administratora' }).click();
}
async function sync(page: Page, value: string) {
  await page.getByLabel('Scenariusz synchronizacji').selectOption(value);
  await page.getByRole('button', { name: 'Symuluj synchronizację' }).click();
}
async function confirmEnding(page: Page, reason: string) {
  const dialog = page.getByRole('dialog', { name: 'Potwierdź zmianę zakończenia wyzwania' });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: 'Potwierdzam zmianę zakończenia' }),
  ).toBeDisabled();
  await dialog.getByLabel('Powód potwierdzonej korekty').fill(reason);
  await dialog.getByRole('button', { name: 'Potwierdzam zmianę zakończenia' }).click();
  await expect(dialog).not.toBeVisible();
}
test('three compact cups, empty bronze, bounded ties, scrolling, sticky header and find me', async ({
  page,
}) => {
  await seed(page);
  await page.goto('/ranking?podglad=uzytkownik');
  await expect(page.locator('.podium-place')).toHaveCount(3);
  await expect(page.locator('.podium-place').nth(0)).toContainText('2. miejsce');
  await expect(page.locator('.podium-place').nth(1)).toContainText('1. miejsce');
  await expect(page.locator('.podium-empty')).toContainText('Miejsce nieobsadzone');
  const region = page.getByRole('region', { name: 'Przewijane wyniki rankingu' });
  await expect.poll(() => region.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  await region.scrollIntoViewIfNeeded();
  await region.evaluate((e) => (e.scrollTop = 180));
  const regionTop = (await region.boundingBox())!.y;
  expect(
    Math.abs((await page.locator('.ranking-list thead th').first().boundingBox())!.y - regionTop),
  ).toBeLessThan(3);
  await page.getByLabel('Szukaj uczestnika').fill('NIE-MA');
  await page.getByRole('button', { name: 'Znajdź mnie' }).scrollIntoViewIfNeeded();
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.getByRole('button', { name: 'Znajdź mnie' }).click();
  await expect(page.locator('#rank-demo-user')).toBeFocused();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollY)).toBeLessThan(4);
  expect(await region.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  const own = (await page.locator('#rank-demo-user').boundingBox())!,
    box = (await region.boundingBox())!;
  expect(own.y).toBeGreaterThan(box.y);
  expect(own.y + own.height).toBeLessThan(box.y + box.height);
  await page.locator('#rank-demo-user a').click();
  await page.getByRole('link', { name: 'Wróć do rankingu' }).click();
  await expect(page).toHaveURL(/strona=2/);
  expect(await region.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  await region.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.ranking-list a').first()).toBeFocused();
  await page.locator('.ranking-list a').last().focus();
  await page.keyboard.press('Tab');
  await expect(
    page
      .getByRole('navigation', { name: 'Strony rankingu' })
      .getByRole('button', { name: 'Poprzednia' }),
  ).toBeFocused();
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład rankingu', { exact: true }).selectOption('ties');
  await navigate(page, 'Ranking');
  const height = (await page.locator('.podium-grid').boundingBox())!.height;
  await page.getByRole('button', { name: 'Wszyscy na miejscu 1 (8)' }).click();
  await expect(page.locator('.podium-participants li')).toHaveCount(8);
  expect((await page.locator('.podium-grid').boundingBox())!.height).toBe(height);
  await capture(page, 'ranking-eight-ties-dialog');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Wszyscy na miejscu 1 (8)' })).toBeFocused();
});
test('compact journey has three totals, side-by-side calendar and trail, with collapsed tools', async ({
  page,
}) => {
  await seed(page);
  await page.goto('/wyzwanie');
  await expect(page.locator('#statystyki dt')).toHaveCount(3);
  for (const name of [
    'Wykonanie i plan',
    'Historia treningów',
    'Skuteczność',
    'Aktualna seria treningowa TJM',
  ])
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
  await expect(page.locator('.training-history')).toHaveCount(0);
  await expect(page.locator('.line-chart:visible')).toHaveCount(0);
  await expect(page.getByTestId('simulator-disclosure')).not.toHaveAttribute('open');
  await expect(page.getByTestId('rules-disclosure')).not.toHaveAttribute('open');
  const calendar = (await page.locator('.calendar-card').boundingBox())!,
    trail = (await page.locator('.milestones-card').boundingBox())!;
  expect(trail.x).toBeGreaterThan(calendar.x + calendar.width - 1);
  expect(Math.abs(trail.y - calendar.y)).toBeLessThan(30);
  await expect(page.locator('.next-increase')).toContainText('14 dni');
  await expect(page.locator('.next-increase')).toContainText('dzień 141');
  await page.getByTestId('simulator-disclosure').locator('summary').first().click();
  await page.getByLabel('Dzień symulacji').fill('730');
  await expect(page.locator('#symulator')).toContainText('53 + 53');
  await capture(page, 'simulator-expanded');
});
test('all lifecycle states, preserved history, ended home and hypothetical simulator', async ({
  page,
}) => {
  await seed(page);
  await page.goto('/wyzwanie?podglad=uzytkownik');
  for (const [value, label] of [
    ['active', 'W trakcie'],
    ['not-started', 'Przed rozpoczęciem'],
    ['pending', 'Oczekuje na potwierdzenie wyników'],
    ['ended', 'Wyzwanie zakończone'],
    ['ended-pending', 'Wyzwanie zakończone'],
  ]) {
    await scenario(page, value!);
    await expect(page.getByTestId('lifecycle-status')).toHaveText(label!);
    if (value!.startsWith('ended')) {
      await expect(page.getByTestId('today-training')).toHaveCount(0);
      await expect(page.locator('.next-increase')).toHaveCount(0);
      await expect(page.locator('.journey-day')).toContainText('120');
      await page.locator('#calendar-2026-12-10').click();
      await expect(page.locator('#szczegoly-dnia')).toContainText('Po zakończeniu wyzwania');
      await expect(page.locator('.milestone-trail')).not.toContainText('Najbliższy próg');
      await expect(page.locator('.milestone-trail')).toContainText('Nieosiągnięty');
    }
    await capture(page, `lifecycle-${value}`);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await capture(page, `lifecycle-${value}-mobile`);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await navigate(page, 'Strona główna');
    await expect(page.locator('[data-home-section="challenge"]')).toContainText(
      value === 'active'
        ? 'Przed dzisiejszym treningiem'
        : value === 'not-started'
          ? 'jeszcze się nie rozpoczęło'
          : label!,
    );
  }
  await navigate(page, 'Wyzwanie TJM');
  await page.getByTestId('simulator-disclosure').locator('summary').first().click();
  await expect(page.getByTestId('simulator-disclosure')).toContainText(
    'Hipotetyczny przebieg pierwotnego planu',
  );
});
test('audited ending correction requires explicit confirmation, cancel preserves data, import cannot reopen', async ({
  page,
}) => {
  await seed(page);
  await admin(page);
  await page.getByLabel('Data treningu', { exact: true }).fill('2026-11-28'); // day 115, target 9
  await page.getByRole('button', { name: 'Zapisz 0 / 0' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Anuluj', exact: true }).click();
  await expect(page.locator('.audit-list li')).toHaveCount(0);
  await page.getByRole('button', { name: 'Zapisz 0 / 0' }).click();
  await confirmEnding(page, 'Potwierdzony niepełny dzień');
  await expect(page.locator('.audit-list')).toContainText('świadomie potwierdził');
  await expect(page.locator('main')).toContainText('późniejszych zapisów poza statystykami');
  await sync(page, 'historical');
  await expect(page.locator('.sync-list')).toContainText('Dzień poza zakończonym wyzwaniem');
  await navigate(page, 'Strona główna');
  await expect(page.locator('[data-home-section="challenge"]')).toContainText(
    'Wyzwanie zakończone',
  );
  await navigate(page, 'Wyzwanie TJM');
  await page.getByRole('link', { name: 'Warsztat administratora DEV' }).click();
  await page.getByLabel('Data treningu', { exact: true }).fill('2026-11-28');
  await page.getByRole('button', { name: 'Zalicz pełny cel' }).click();
  await confirmEnding(page, 'Poprawiono omyłkowe zero');
  await expect(page.locator('.audit-list')).toContainText('Poprawiono omyłkowe zero');
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  await expect(page.getByTestId('lifecycle-status')).toHaveText(
    'Oczekuje na potwierdzenie wyników',
  );
  await expect(page.getByTestId('today-training')).toBeVisible();
});
test('exact replacement sums, duplicate import and accepted conflict are coherent in UI', async ({
  page,
}) => {
  await seed(page);
  await admin(page);
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  const totals = () => page.locator('#statystyki dd').allTextContents();
  const number = (s: string) => Number(s.replace(/\D/g, ''));
  const initial = (await totals()).map(number);
  await page.getByRole('link', { name: 'Warsztat administratora DEV' }).click();
  await page.getByRole('button', { name: 'Zalicz pełny cel' }).click();
  await page.getByLabel('Pompki wykonane').fill('15');
  await page.getByLabel('Podciągnięcia wykonane').fill('12');
  await page.getByRole('button', { name: 'Zapisz całkowity wynik' }).click();
  await page.getByRole('button', { name: 'Zapisz całkowity wynik' }).click();
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  const after = (await totals()).map(number);
  expect(after[1]! - initial[1]!).toBe(15);
  expect(after[2]! - initial[2]!).toBe(12);
  await expect(page.locator('#szczegoly-dnia')).toContainText('15 / 10');
  await page.getByRole('link', { name: 'Warsztat administratora DEV' }).click();
  for (const value of ['full', 'duplicate', 'second', 'conflict']) await sync(page, value);
  await page.getByRole('button', { name: 'Przyjmij wynik publikacji' }).click();
  const accepted = page.locator('.sync-list li').filter({ hasText: 'conflict-85' });
  await expect(accepted).toContainText('Przyjęto nowy wynik');
  await expect(accepted).not.toContainText('Powiązano bez zmiany wyniku');
  await capture(page, 'admin-conflict-accepted');
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  const imported = (await totals()).map(number);
  expect(imported[1]! - after[1]!).toBe(10);
  expect(imported[2]! - after[2]!).toBe(10);
  await expect(page.getByTestId('lifecycle-status')).toHaveText('W trakcie');
  await navigate(page, 'Strona główna');
  await expect(page.locator('[data-home-section="challenge"]')).toContainText(String(imported[1]));
});
test('solar selects mountain night and preserves manual preferences and other palettes', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-06-21T12:00:00Z') });
  await page.goto('/ustawienia');
  const skin = page.getByRole('combobox', { name: 'Skórka', exact: true }),
    theme = page.getByRole('combobox', { name: 'Motyw', exact: true });
  for (const [s, t, bg, surface] of [
    ['adventure', 'light', '#f5efe3', '#fff9ec'],
    ['gaming', 'light', '#f1edfc', '#ffffff'],
    ['gaming', 'dark', '#100e26', '#211b3c'],
    ['adventure', 'dark', '#12161c', '#20262f'],
  ]) {
    await skin.selectOption(s!);
    await theme.selectOption(t!);
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
      ),
    ).toBe(bg);
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--surface').trim(),
      ),
    ).toBe(surface);
  }
  await theme.selectOption('solar');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.clock.setSystemTime(new Date('2026-06-21T22:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
    ),
  ).toBe('#12161c');
  await page.reload();
  await expect(theme).toHaveValue('solar');
});
test('mobile cups stay side by side and table touch scrolling can leave its boundaries', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/ranking?podglad=uzytkownik');
  await expect(page.locator('.podium-place')).toHaveCount(3);
  const boxes = await page
    .locator('.podium-place')
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON()));
  expect(boxes[0]!.right).toBeLessThanOrEqual(boxes[1]!.left);
  expect(boxes[1]!.right).toBeLessThanOrEqual(boxes[2]!.left);
  const region = page.locator('.ranking-scroll');
  await region.scrollIntoViewIfNeeded();
  await region.evaluate((e) => (e.scrollTop = e.scrollHeight));
  // Leave document scroll space below; testing at the document end cannot show scroll chaining.
  await page.evaluate(() => window.scrollBy(0, -250));
  await expect(region).toHaveCSS('overscroll-behavior-y', 'auto');
  const cdp = await context.newCDPSession(page);
  const box = (await region.boundingBox())!;
  const start = await page.evaluate(() => scrollY);
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(Math.min(700, box.y + box.height / 2));
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 8; step++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y - step * 30 }],
    });
    await page.evaluate(() => new Promise(requestAnimationFrame));
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start);
  await page.setViewportSize({ width: 720, height: 1000 });
  await page.addStyleTag({ content: 'html {font-size:200% !important}' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await context.close();
});
