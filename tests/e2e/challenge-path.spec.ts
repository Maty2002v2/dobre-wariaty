import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const shots = 'docs/assets/screenshots/etap-01d1-2';
async function navigate(page: Page, name: string) {
  await page
    .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
    .getByRole('link', { name, exact: true })
    .click();
}
async function scenario(page: Page, value: string) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład wyzwania', { exact: true }).selectOption(value);
  await navigate(page, 'Wyzwanie TJM');
}
async function capture(page: Page, name: string, selector?: string) {
  await mkdir(shots, { recursive: true });
  await page.locator('img').evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (node) => {
        const image = node as HTMLImageElement;
        image.loading = 'eager';
        await image.decode();
      }),
    );
    await document.fonts.ready;
  });
  if (selector)
    await page
      .locator(selector)
      .screenshot({ path: `${shots}/${name}.png`, animations: 'disabled' });
  else
    await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true, animations: 'disabled' });
}
async function overflow(page: Page) {
  expect(
    await page.evaluate(
      () => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    ),
  ).toBe(0);
}
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() =>
    localStorage.setItem(
      'dw-appearance-v1',
      JSON.stringify({ version: 1, skin: 'adventure', theme: 'dark' }),
    ),
  );
});
test('four compact calendar categories preserve selection, details, keyboard and month navigation', async ({
  page,
}) => {
  await page.goto('/wyzwanie?podglad=uzytkownik');
  await expect(page.locator('.calendar-legend li')).toHaveCount(4);
  await expect(page.locator('.calendar-legend')).toHaveText(
    /Zaliczony.*Oczekuje na potwierdzenie.*Koniec wyzwania.*Poza aktywnym okresem/s,
  );
  const today = page.locator('#calendar-2026-12-10');
  await expect(today).toHaveClass(/is-today/);
  await expect(today.locator('small')).toHaveText('?');
  await today.click();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Brak danych / 10');
  await expect(page.locator('#szczegoly-dnia')).toContainText('Wynik oczekuje');
  await expect(today).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#calendar-2026-12-09')).toBeFocused();
  await expect(page.locator('#szczegoly-dnia')).toContainText('9 / 9');
  await expect(page.locator('#calendar-2026-12-09 small')).toHaveText('✓');
  await page.getByRole('button', { name: 'Poprzedni miesiąc', exact: true }).click();
  await expect(page.getByLabel('Miesiąc i rok')).toHaveValue('2026-11');
  await page.getByRole('button', { name: 'Bieżący miesiąc', exact: true }).click();
  await page.locator('#calendar-2026-12-11').click();
  await expect(page.locator('#calendar-2026-12-11 small')).toHaveText('');
  await expect(page.locator('#szczegoly-dnia')).toContainText('Nadchodzący');
  await page.getByLabel('Miesiąc i rok').fill('2026-08');
  await page.locator('#calendar-2026-08-05').click();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Przed startem');
  await expect(page.locator('#calendar-2026-08-05 small')).toHaveText('');
  await page.getByLabel('Miesiąc i rok').fill('2026-10');
  await page.locator('#calendar-2026-10-29').click();
  await expect(page.locator('#calendar-2026-10-29 small')).toHaveText('?');
  await expect(page.locator('#szczegoly-dnia')).toContainText('Brak danych');
  await capture(page, 'calendar-pending', '#kalendarz');
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await page.locator('.calendar-legend').boundingBox())!.height).toBeLessThan(90);
  await overflow(page);
});
test('compact progress and keyboard disclosure expose exactly 28 grouped milestones', async ({
  page,
}) => {
  await page.goto('/wyzwanie'); // Public guest can inspect the same demo history.
  const disclosure = page.getByTestId('milestone-disclosure');
  await expect(page.locator('[data-milestone-group]')).toHaveCount(3);
  await expect(disclosure).not.toHaveAttribute('open');
  await expect(page.locator('[data-milestone-group="days"]')).toContainText('84 / 100');
  await expect(
    page.locator('[data-milestone-group="pushups"] [role="progressbar"]'),
  ).toHaveAttribute('aria-valuenow', '63.1');
  await expect(
    page.locator('[data-milestone-group="pullups"] [role="progressbar"]'),
  ).toHaveAttribute('aria-valuenow', '62.3');
  const summary = disclosure.locator('summary');
  await expect(summary).toHaveText('Zobacz pełną ścieżkę · 28 kamieni milowych');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(disclosure).toHaveAttribute('open', '');
  await expect(page.locator('[data-milestone]')).toHaveCount(28);
  for (const [category, count] of [
    ['days', 10],
    ['pushups', 9],
    ['pullups', 9],
  ] as const)
    await expect(page.locator(`[data-milestone^="${category}-"]`)).toHaveCount(count);
  await expect(page.locator('[data-milestone="days-100"]')).toHaveAttribute(
    'data-state',
    'pending',
  );
  await expect(page.locator('[data-milestone="days-100"] time')).toHaveCount(0);
  await capture(page, 'full-path-desktop', '.milestone-trail');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, 'full-path-mobile', '.milestone-trail');
  await overflow(page);
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(disclosure).not.toHaveAttribute('open');
  await expect(page.locator('[data-milestone]').first()).not.toBeVisible();
  await expect(summary).toBeFocused();
  await expect(summary).not.toHaveCSS('outline-style', 'none');
});
test('lifecycle scenarios preserve one ending marker, prior gaps and public history', async ({
  page,
}) => {
  await page.goto('/wyzwanie?podglad=uzytkownik');
  for (const value of [
    'not-started',
    'active',
    'partial',
    'ended',
    'ended-zero',
    'ended-pending',
  ]) {
    await scenario(page, value);
    const ended = value.startsWith('ended');
    await expect(page.locator('.calendar-day.calendar-status-ended')).toHaveCount(ended ? 1 : 0);
    if (ended) {
      await expect(page.locator('#calendar-2026-12-03 small')).toHaveText('×');
      await page.locator('#calendar-2026-12-03').click();
      await expect(page.locator('#szczegoly-dnia')).toContainText('Ten dzień kończy wyzwanie');
      await expect(page.locator('.ending-reason')).toContainText(
        value === 'ended-zero' ? '0 / 9' : '8 / 9',
      );
      await expect(page.locator('#calendar-2026-12-04 small')).toHaveText('');
      await page.locator('#calendar-2026-12-04').click();
      await expect(page.locator('#szczegoly-dnia')).toContainText('Po zakończeniu wyzwania');
    } else if (value === 'not-started') {
      await expect(page.locator('.calendar-day small').filter({ hasText: /[✓?×]/ })).toHaveCount(0);
      await expect(page.locator('[data-milestone-group="days"]')).toContainText('0 / 1');
    } else await expect(page.locator('#calendar-2026-12-10 small')).toHaveText('?');
    await capture(page, `calendar-${value}`, '#kalendarz');
    await capture(page, `milestones-${value}`, '.milestone-trail');
    await page.setViewportSize({ width: 390, height: 844 });
    await overflow(page);
  }
});
test('next thresholds and final path use independent actual totals without limiting the challenge', async ({
  page,
}) => {
  await page.goto('/wyzwanie?podglad=uzytkownik');
  for (const value of [
    'milestone-first',
    'milestone-different',
    'milestone-high',
    'milestone-final',
  ]) {
    await scenario(page, value);
    const push = page.locator('[data-milestone-group="pushups"]');
    const pull = page.locator('[data-milestone-group="pullups"]');
    if (value === 'milestone-first') {
      await expect(push.locator('.trail-last')).toContainText(/1\s?000 pompek/);
      await expect(push.locator('.trail-target')).toContainText(/5\s?000 pompek/);
      await expect(push.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20');
      await expect(pull.locator('.trail-target')).toContainText(/1\s?000 podciągnięć/);
    }
    if (value === 'milestone-different') {
      await expect(push.locator('.trail-target')).toContainText(/10\s000 pompek/);
      await expect(pull.locator('.trail-target')).toContainText(/5\s?000 podciągnięć/);
    }
    if (value === 'milestone-final') {
      await expect(page.locator('.trail-complete')).toHaveCount(3);
      await expect(page.locator('[data-milestone-group="days"]')).toContainText(
        /10\s020 \/ 10\s000/,
      );
      await expect(page.locator('#statystyki')).toContainText(/10\s021/);
      await expect(push.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    }
    await capture(page, `${value}-desktop`, '.milestone-trail');
    await page.setViewportSize({ width: 390, height: 844 });
    await capture(page, `${value}-mobile`, '.milestone-trail');
    await page.getByTestId('milestone-disclosure').locator('summary').click();
    await expect(page.locator('[data-milestone="pushups-1000000"]')).toBeVisible();
    await overflow(page);
  }
  await page.goto('/wyzwanie');
  await expect(page.locator('[data-milestone-group="days"]')).toContainText('84 / 100');
  await expect(page.locator('.trail-complete')).toHaveCount(0);
});
test('audited corrections update achieved milestones and move the ending marker', async ({
  page,
}) => {
  await page.goto('/wyzwanie?podglad=uzytkownik');
  await scenario(page, 'milestone-first');
  await page.getByRole('link', { name: 'Warsztat administratora DEV' }).click();
  await page.getByRole('button', { name: 'Włącz demonstrację administratora' }).click();
  await page.getByLabel('Pompki wykonane').fill('361');
  await page.getByRole('button', { name: 'Zapisz całkowity wynik' }).click();
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  await expect(page.locator('[data-milestone-group="pushups"] .trail-target')).toContainText(
    /1\s?000/,
  );
  await expect(page.locator('[data-milestone-group="pushups"]')).toContainText(/999 \/ 1\s000/);
  await scenario(page, 'ended-pending');
  await page.getByRole('link', { name: 'Warsztat administratora DEV' }).click();
  await page.getByLabel('Data treningu', { exact: true }).fill('2026-10-29');
  await page.getByRole('button', { name: 'Zapisz 0 / 0' }).click();
  const dialog = page.getByRole('dialog', { name: 'Potwierdź zmianę zakończenia wyzwania' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Powód potwierdzonej korekty').fill('Weryfikacja wcześniejszego dnia');
  await dialog.getByRole('button', { name: 'Potwierdzam zmianę zakończenia' }).click();
  await expect(page.locator('.audit-list')).toContainText('Weryfikacja wcześniejszego dnia');
  await page.getByRole('link', { name: '← Publiczne wyzwanie' }).click();
  await expect(page.locator('#calendar-2026-10-29 small')).toHaveText('×');
  await expect(page.locator('.calendar-status-ended.calendar-day')).toHaveCount(1);
  await page.getByLabel('Miesiąc i rok').fill('2026-12');
  await expect(page.locator('#calendar-2026-12-03 small')).toHaveText('');
  await expect(page.locator('.calendar-status-ended.calendar-day')).toHaveCount(0);
  await capture(page, 'calendar-corrected-ending', '#kalendarz');
});
test('four appearances fit nine widths, expanded paths, enlarged text and reduced motion', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/wyzwanie?podglad=uzytkownik');
  for (const skin of ['adventure', 'gaming'])
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await navigate(page, 'Ustawienia');
      await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption(skin);
      await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption(theme);
      await navigate(page, 'Wyzwanie TJM');
      await capture(page, `compact-${skin}-${theme}-desktop`);
      for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 844 });
        await overflow(page);
        if (width === 390) await capture(page, `compact-${skin}-${theme}-mobile`);
        const details = page.getByTestId('milestone-disclosure');
        await details.locator('summary').click();
        await expect(page.locator('[data-milestone="pullups-1000000"]')).toBeVisible();
        await overflow(page);
        await details.locator('summary').click();
        await expect(details).not.toHaveAttribute('open');
      }
    }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await page.getByTestId('milestone-disclosure').locator('summary').click();
  await overflow(page);
  await page.locator('[data-milestone="pullups-1000000"]').scrollIntoViewIfNeeded();
  const last = (await page.locator('[data-milestone="pullups-1000000"]').boundingBox())!;
  expect(last.y + last.height).toBeLessThan(844 - 64);
  expect(errors).toEqual([]);
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('calendar and full path are usable by touch above the bottom navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/wyzwanie?podglad=uzytkownik');
    await page.locator('#calendar-2026-12-10').tap();
    await expect(page.locator('#szczegoly-dnia')).toContainText('? Oczekuje na potwierdzenie');
    await expect(page.locator('#szczegoly-dnia')).not.toContainText('◷');
    const summary = page.getByTestId('milestone-disclosure').locator('summary');
    await summary.tap();
    const last = page.locator('[data-milestone="pullups-1000000"]');
    await last.scrollIntoViewIfNeeded();
    expect((await last.boundingBox())!.y + (await last.boundingBox())!.height).toBeLessThan(780);
    await capture(page, 'full-path-touch', '.milestone-trail');
    await summary.tap();
    await expect(page.getByTestId('milestone-disclosure')).not.toHaveAttribute('open');
    await overflow(page);
  });
});
