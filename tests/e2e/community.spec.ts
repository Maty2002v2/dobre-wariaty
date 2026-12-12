import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const shots = 'test-results/stage-01d1-1-regression';
async function seed(page: Page, skin = 'adventure', theme = 'light') {
  await page.addInitScript(
    ({ skin, theme }) => {
      localStorage.setItem('dw-appearance-v1', JSON.stringify({ version: 1, skin, theme }));
    },
    { skin, theme },
  );
}
async function overflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}
async function capture(page: Page, name: string, selector?: string) {
  await mkdir(shots, { recursive: true });
  await page.locator('img').evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (node) => {
        const img = node as HTMLImageElement;
        img.loading = 'eager';
        await img.decode();
      }),
    );
    await document.fonts.ready;
  });
  await overflow(page);
  if (selector)
    await page
      .locator(selector)
      .screenshot({ path: `${shots}/${name}.png`, animations: 'disabled' });
  else
    await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true, animations: 'disabled' });
}
async function navigate(page: Page, label: string) {
  const desktop = page.getByRole('navigation', { name: 'Główna nawigacja', exact: true });
  await desktop.getByRole('link', { name: label, exact: true }).click();
}
async function admin(page: Page) {
  await page.goto('/dev/wyzwanie?podglad=uzytkownik');
  await page.getByRole('button', { name: 'Włącz demonstrację administratora' }).click();
}
async function sync(page: Page, scenario: string) {
  await page.getByLabel('Scenariusz synchronizacji').selectOption(scenario);
  await page.getByRole('button', { name: 'Symuluj synchronizację' }).click();
}
test('ranking search, pagination, archive, ties, own position and public profile return', async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?podglad=uzytkownik');
  await navigate(page, 'Ranking');
  await expect(page.locator('.ranking-list tbody tr')).toHaveCount(25);
  await expect(page.locator('.podium-place')).toHaveCount(3);
  await page
    .getByRole('navigation', { name: 'Strony rankingu' })
    .getByRole('button', { name: 'Następna' })
    .click();
  await expect(page.locator('.ranking-list tbody tr').first()).toContainText('26.');
  await page.getByLabel('Szukaj uczestnika').fill('NIE-MA');
  await expect(page.getByText('Brak wyników wyszukiwania.', { exact: true })).toBeVisible();
  await capture(page, 'ranking-no-results');
  await page.getByRole('button', { name: 'Znajdź mnie' }).click();
  await expect(page.locator('#rank-demo-user')).toBeFocused();
  await expect(page.locator('#rank-demo-user')).toContainText('1 650');
  await capture(page, 'ranking-own');
  await page.locator('#rank-demo-user').getByRole('link').click();
  await expect(page.getByRole('heading', { name: 'Profil publiczny' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('1 420');
  await capture(page, 'profile-hidden');
  await page.getByRole('link', { name: 'Wróć do rankingu' }).click();
  await expect(page).toHaveURL(/strona=2/);
  await page.getByLabel('Szukaj uczestnika').fill('wariat01');
  await expect(page.locator('.ranking-list tbody tr')).toHaveCount(1);
  await capture(page, 'ranking-search');
  await page.getByRole('button', { name: 'Wyczyść wyszukiwanie' }).click();
  await page.getByLabel('Rodzaj rankingu').selectOption('miesieczny');
  await expect(page.locator('.podium-place li')).toHaveCount(2);
  await capture(page, 'ranking-monthly');
  await page.getByLabel('Miesiąc rankingu').selectOption('2026-11');
  await expect(page.locator('.own-summary')).toContainText('1. miejsce');
  await capture(page, 'ranking-archive');
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład rankingu').selectOption('ties');
  await navigate(page, 'Ranking');
  await expect(page.locator('.podium-place li')).toHaveCount(2);
  await page.getByRole('button', { name: 'Wszyscy na miejscu 1 (8)' }).click();
  await expect(page.locator('.podium-participants li')).toHaveCount(8);
  await page.getByRole('button', { name: 'Zamknij okno' }).click();
  await capture(page, 'ranking-ties');
});
test('five independent privacy toggles update only public optional sections', async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/ustawienia?podglad=uzytkownik');
  for (const label of [
    'Data dołączenia',
    'Aktualna seria',
    'Najdłuższa seria',
    'Trofea',
    'Osiągnięcia',
  ])
    await expect(page.getByRole('checkbox', { name: label, exact: true })).not.toBeChecked();
  await page.getByRole('checkbox', { name: 'Trofea', exact: true }).check();
  await capture(page, 'privacy-settings', '#prywatnosc');
  await page.getByRole('link', { name: 'Otwórz mój publiczny profil' }).click();
  await expect(page.locator('main')).toContainText('Pamiątkowe trofea');
  await expect(page.locator('main')).not.toContainText('Data dołączenia');
  await navigate(page, 'Ustawienia');
  for (const label of ['Data dołączenia', 'Aktualna seria', 'Najdłuższa seria', 'Osiągnięcia'])
    await page.getByRole('checkbox', { name: label, exact: true }).check();
  await page.getByRole('link', { name: 'Otwórz mój publiczny profil' }).click();
  await capture(page, 'profile-visible');
  await expect(page.locator('main')).toContainText('126 dni');
  await navigate(page, 'Ustawienia');
  await page.getByRole('checkbox', { name: 'Trofea', exact: true }).uncheck();
  await page.getByRole('link', { name: 'Otwórz mój publiczny profil' }).click();
  await expect(page.getByRole('heading', { name: 'Pamiątkowe trofea' })).toHaveCount(0);
  await expect(page.locator('main')).toContainText('126 dni');
});
test('guest, unclassified user, missing profile and data states are explicit', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/ranking');
  await expect(page.getByRole('button', { name: 'Znajdź mnie' })).toHaveCount(0);
  await page.goto('/spolecznosc/missing');
  await expect(page.locator('main')).toContainText('Użytkownik jest niedostępny');
  await page.goto('/ustawienia?podglad=uzytkownik');
  await page.getByLabel('Przykład rankingu').selectOption('unranked');
  await navigate(page, 'Ranking');
  await expect(page.locator('.own-summary')).toContainText('Niesklasyfikowany');
  for (const [status, text] of [
    ['loading', 'Ładowanie danych'],
    ['empty', 'Brak danych'],
    ['error', 'Nie udało się odczytać danych'],
  ]) {
    await navigate(page, 'Ustawienia');
    await page.getByLabel('Stan danych rankingu', { exact: true }).selectOption(status!);
    await navigate(page, 'Ranking');
    await expect(page.locator('main')).toContainText(text!);
  }
  await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
  await expect(page.locator('.ranking-list tbody tr')).toHaveCount(25);
  await page.goto('/ranking?typ=miesieczny&miesiac=1999-01');
  await expect(page.locator('main')).toContainText('Brak danych dla tego miesiąca');
});
test('calendar replaces separate history; forecast and keyboard navigation remain available', async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/wyzwanie');
  await expect(page.getByTestId('today-training')).toContainText('Dzień 127');
  await expect(page.getByTestId('today-training')).toContainText('Brak danych / 10');
  await page.locator('#calendar-2026-12-09').click();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Dzień 126');
  await capture(page, 'challenge-calendar', '#kalendarz');
  await capture(page, 'challenge-day', '#szczegoly-dnia');
  await page.locator('#calendar-2026-12-09').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#calendar-2026-12-10')).toBeFocused();
  await page.getByLabel('Miesiąc i rok').fill('2024-02');
  await expect(page.locator('.calendar-day')).toHaveCount(29);
  await page.locator('#calendar-2024-02-29').click();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Przed startem');
  await page.getByRole('button', { name: 'Bieżący miesiąc', exact: true }).click();
  await page.locator('#calendar-2026-12-11').click();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Nadchodzący');
  await expect(page.locator('#szczegoly-dnia')).toContainText('Brak danych');
  await expect(page.locator('.training-history')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Wykonanie i plan' })).toHaveCount(0);
  await expect(page.getByTestId('simulator-disclosure')).not.toHaveAttribute('open');
  await expect(page.getByTestId('rules-disclosure')).not.toHaveAttribute('open');
  await page.getByTestId('simulator-disclosure').locator('summary').first().click();
  await expect(page.locator('#symulator')).toContainText('4 941');
  await page.getByRole('button', { name: '2 lata', exact: true }).click();
  await expect(page.locator('#symulator')).toContainText('53 + 53');
  await page.getByLabel('Dzień symulacji').fill('365');
  await expect(page.locator('#symulator')).toContainText('9 882');
  await capture(page, 'challenge-simulator', '#symulator');
  await page.locator('#symulator summary').click();
  await expect(page.locator('#symulator table')).toBeVisible();
});
test('admin corrections, duplicates, conflicts, audit and homepage stay synchronized', async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await admin(page);
  await capture(page, 'admin-initial');
  await page.getByRole('button', { name: 'Zalicz pełny cel' }).click();
  await expect(page.getByLabel('Pompki wykonane')).toHaveValue('10');
  await page.getByLabel('Pompki wykonane').fill('15');
  await page.getByLabel('Podciągnięcia wykonane').fill('12');
  await page.getByLabel('Notatka publiczna').fill('Przykładowy dodatkowy wysiłek.');
  await page.getByLabel('Przyczyna korekty').fill('Prywatna przyczyna kontrolna');
  await page.getByRole('button', { name: 'Zapisz całkowity wynik' }).click();
  await expect(page.getByRole('status')).toContainText('Zapisano');
  await capture(page, 'admin-correction');
  await sync(page, 'full');
  const events = await page.locator('.audit-list li').count();
  await sync(page, 'duplicate');
  await expect(page.locator('.audit-list li')).toHaveCount(events);
  await sync(page, 'second');
  await sync(page, 'conflict');
  await expect(page.locator('.sync-list')).toContainText('Konflikt');
  await capture(page, 'admin-conflict', '#synchronizacja');
  await page.getByRole('button', { name: 'Przyjmij wynik publikacji' }).click();
  await expect(page.locator('.sync-list')).toContainText('Administrator zatwierdził');
  await capture(page, 'admin-resolved', '#synchronizacja');
  await sync(page, 'error');
  await expect(page.locator('.sync-list')).toContainText('Symulowana awaria');
  await sync(page, 'deleted');
  await expect(page.locator('.sync-list')).toContainText('Niedostępny materiał');
  await navigate(page, 'Strona główna');
  await expect(page.locator('[data-home-section="challenge"]')).toContainText('15 / 10');
  await expect(page.locator('main')).not.toContainText('Prywatna przyczyna');
  await page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }).click();
  await expect(page.locator('[data-home-section="ranking"]')).toContainText('1 652');
  await capture(page, 'home-updated');
  await navigate(page, 'Ustawienia');
  await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption('gaming');
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption('dark');
  await navigate(page, 'Wyzwanie TJM');
  await expect(page.getByTestId('today-training')).toContainText('15 / 10');
  await expect(page.getByTestId('today-training').getByRole('progressbar').first()).toHaveAttribute(
    'aria-valuenow',
    '100',
  );
});
test('before-start challenge and bounded multi-year history', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/ustawienia');
  await page.getByLabel('Przykład wyzwania', { exact: true }).selectOption('not-started');
  await navigate(page, 'Wyzwanie TJM');
  await expect(page.getByTestId('lifecycle-status')).toContainText('Przed rozpoczęciem');
  await expect(page.getByTestId('today-training')).toHaveCount(0);
  await expect(page.locator('.training-history li')).toHaveCount(0);
  await capture(page, 'challenge-before');
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład wyzwania', { exact: true }).selectOption('long');
  await navigate(page, 'Wyzwanie TJM');
  await expect(page.getByTestId('today-training')).toContainText('5 001');
  await expect(page.locator('.training-history')).toHaveCount(0);
  await expect(page.locator('.calendar-day')).toHaveCount(31);
  await page.getByLabel('Miesiąc i rok').fill('2013-04');
  await expect(page.locator('.calendar-day')).toHaveCount(30);
});
for (const skin of ['adventure', 'gaming'])
  for (const theme of ['light', 'dark']) {
    test(`${skin}/${theme}: main pages, four appearances and nine responsive widths`, async ({
      page,
    }) => {
      test.setTimeout(180000);
      await seed(page, skin, theme);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      for (const [path, name] of [
        ['/ranking', 'ranking'],
        ['/spolecznosc/demo-ania', 'profile'],
        ['/wyzwanie', 'challenge'],
      ]) {
        await page.goto(`${path}?podglad=uzytkownik`);
        for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
          await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
          await overflow(page);
          if (width === 390 || width === 1440)
            await capture(page, `${name}-${width === 390 ? 'mobile' : 'desktop'}-${skin}-${theme}`);
        }
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await admin(page);
      for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
        await overflow(page);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await capture(page, `admin-mobile-${skin}-${theme}`);
      expect(errors).toEqual([]);
    });
  }
test('touch, large text, reduced motion and keyboard focus remain usable', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/wyzwanie');
  await page.locator('#calendar-2026-12-09').tap();
  await expect(page.locator('#szczegoly-dnia')).toContainText('Dzień 126');
  await overflow(page);
  await page.setViewportSize({ width: 720, height: 1000 });
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await overflow(page);
  await page.locator('#calendar-2026-12-10').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#calendar-2026-12-11')).toBeFocused();
  await expect(page.locator('#calendar-2026-12-11')).not.toHaveCSS('outline-style', 'none');
  await context.close();
});

test('many ties, large values and partially known results remain usable', async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/ustawienia?podglad=uzytkownik');
  for (const variant of ['ties', 'long']) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (!page.url().includes('/ustawienia')) await navigate(page, 'Ustawienia');
    await page.getByLabel('Przykład rankingu', { exact: true }).selectOption(variant);
    await navigate(page, 'Ranking');
    await expect(page.locator('.podium-place')).toHaveCount(3);
    await expect(page.locator('.podium-place li')).toHaveCount(2);
    await page
      .getByRole('button', { name: `Wszyscy na miejscu 1 (${variant === 'ties' ? 8 : 4})` })
      .click();
    await expect(page.locator('.podium-participants li')).toHaveCount(variant === 'ties' ? 8 : 4);
    await page.getByRole('button', { name: 'Zamknij okno' }).click();
    for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await overflow(page);
    }
  }
  await navigate(page, 'Ustawienia');
  await page.getByLabel('Przykład wyzwania', { exact: true }).selectOption('partial-data');
  await navigate(page, 'Wyzwanie TJM');
  await expect(page.getByTestId('today-training')).toContainText('7 / 10');
  await expect(page.getByTestId('today-training')).toContainText('Brak danych / 10');
});
test('administration is a separate opt-in and rejects invalid training dates', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/dev/wyzwanie?podglad=uzytkownik&administrator=true');
  await expect(page.getByRole('button', { name: 'Zapisz całkowity wynik' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Włącz demonstrację administratora' }).click();
  await page.getByLabel('Data treningu', { exact: true }).fill('2026-12-11');
  await expect(page.getByRole('button', { name: 'Zalicz pełny cel' })).toBeDisabled();
  await page.getByLabel('Data treningu', { exact: true }).fill('2026-01-01');
  await expect(page.getByRole('button', { name: 'Zapisz całkowity wynik' })).toBeDisabled();
  await page.getByRole('button', { name: 'Zakończ demonstrację administratora' }).click();
  await expect(page.getByRole('button', { name: 'Symuluj synchronizację' })).toHaveCount(0);
});
