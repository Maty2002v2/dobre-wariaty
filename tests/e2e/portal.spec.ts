import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { navigation } from '../../frontend/src/config/navigation';
const shots = 'test-results/stage-01b-regression';
const skins = ['adventure', 'gaming'] as const;
const themes = ['light', 'dark'] as const;
async function seed(page: Page, skin = 'adventure', theme = 'light') {
  await page.addInitScript(
    ({ skin, theme }) => {
      if (!localStorage.getItem('dw-appearance-v1'))
        localStorage.setItem('dw-appearance-v1', JSON.stringify({ version: 1, skin, theme }));
    },
    { skin, theme },
  );
}
async function ready(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect
    .poll(() =>
      page.locator('img:visible').evaluateAll((imgs) =>
        imgs.every((node) => {
          const img = node as HTMLImageElement;
          const box = img.getBoundingClientRect();
          return (
            box.top >= innerHeight || box.bottom <= 0 || (img.complete && img.naturalWidth > 0)
          );
        }),
      ),
    )
    .toBe(true);
}
async function noOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}
async function appearance(page: Page, skin: string, theme: string) {
  await page.goto('/ustawienia?podglad=uzytkownik');
  await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption(skin);
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption(theme);
  await page.goto('/?podglad=uzytkownik');
  await ready(page);
}
test('all planned routes support direct entry and reload without runtime or asset errors', async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400 && response.request().resourceType() === 'image')
      errors.push(response.url());
  });
  for (const route of navigation) {
    await page.goto(route.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      route.id === 'home'
        ? 'Każdego dnia o krok dalej'
        : route.id === 'design-system'
          ? 'Galeria systemu wizualnego'
          : route.id === 'ranking'
            ? 'Ranking społeczności'
            : route.label,
    );
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (route.access === 'personal')
      await expect(
        page.getByRole('heading', { name: 'Twoje miejsce w społeczności' }),
      ).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test('desktop sidebar preserves page, appearance and explicit preference through resize and reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await seed(page);
  await page.goto('/ustawienia');
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption('dark');
  const layout = page.getByTestId('portal-layout');
  await layout.evaluate((el) => el.setAttribute('data-instance-check', 'retained'));
  const before = await page.evaluate(() => localStorage.getItem('dw-appearance-v1'));
  await page.getByRole('button', { name: 'Zwiń menu', exact: true }).click();
  await expect(page).toHaveURL(/\/ustawienia$/);
  await expect(page.getByRole('combobox', { name: 'Motyw', exact: true })).toHaveValue('dark');
  await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
  await page
    .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
    .getByRole('link', { name: 'Ranking', exact: true })
    .focus();
  await expect(page.getByRole('tooltip')).toHaveText('Ranking');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  const rankingLink = page
    .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
    .getByRole('link', { name: 'Ranking', exact: true });
  await rankingLink.hover();
  await page.getByRole('tooltip').hover();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/ranking$/);
  await expect(layout).toHaveAttribute('data-instance-check', 'retained');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/\/ustawienia$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/ranking$/);
  await page.reload();
  await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
  await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).click();
  const preference = await page.evaluate(() => localStorage.getItem('dw-sidebar-v1'));
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
  await expect(page.getByRole('button', { name: 'Rozwiń menu', exact: true })).toBeDisabled();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '240px');
  expect(await page.evaluate(() => localStorage.getItem('dw-sidebar-v1'))).toBe(preference);
  expect(await page.evaluate(() => localStorage.getItem('dw-appearance-v1'))).toBe(before);
  await expect(
    page
      .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
      .getByRole('link', { name: 'Ranking', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
});
test('mobile uses exactly five shortcuts and one focus-contained drawer with all close methods', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page);
  await page.goto('/');
  const bottom = page.getByRole('navigation', { name: 'Dolna nawigacja', exact: true });
  expect(await bottom.locator('a,button').allTextContents()).toEqual([
    'Start',
    'Ranking',
    'Targ',
    'Profil',
    'Więcej',
  ]);
  const more = bottom.getByRole('button', { name: 'Więcej' });
  await more.click();
  const drawer = page.getByRole('dialog', { name: 'Nasz świat', exact: true });
  await expect(drawer).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab');
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Shift+Tab');
  expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(drawer).not.toBeVisible();
  await expect(more).toBeFocused();
  const opener = page.getByRole('button', { name: 'Otwórz menu', exact: true });
  await opener.click();
  await drawer.getByRole('button', { name: 'Zamknij okno' }).click();
  await expect(opener).toBeFocused();
  await opener.click();
  await page.mouse.click(385, 150);
  await expect(drawer).not.toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(opener).toBeFocused();
  await more.click();
  await drawer.getByRole('link', { name: 'Ranking', exact: true }).click();
  await expect(drawer).not.toBeVisible();
  await expect(page).toHaveURL(/\/ranking$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  for (const [label, path] of [
    ['Targ', '/targowisko'],
    ['Profil', '/profil'],
    ['Start', '/'],
  ]) {
    await bottom.getByRole('link', { name: label!, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
  await more.click();
  await page.setViewportSize({ width: 768, height: 360 });
  await expect(drawer).not.toBeVisible();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await page
    .getByRole('navigation', { name: 'Główna nawigacja', exact: true })
    .getByRole('link', { name: 'Ustawienia', exact: true })
    .click();
  await expect(page).toHaveURL(/\/ustawienia$/);
  await noOverflow(page);
});
test('wallet, streak, notifications and avatar use the same demo data and close accessibly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await seed(page);
  await page.goto('/?podglad=uzytkownik');
  const header = page.getByTestId('portal-header');
  await expect(header).toContainText('1 420');
  await expect(header).toContainText('126');
  const wallet = header.getByRole('button', { name: 'Otwórz portfel Punktów Stylu' });
  await wallet.click();
  let panel = page.getByRole('dialog', { name: 'Twój portfel · demo', exact: true });
  await expect(panel).toContainText('1 420');
  await page.keyboard.press('Escape');
  await expect(wallet).toBeFocused();
  await wallet.click();
  await panel.getByRole('link', { name: 'Historia Punktów Stylu', exact: true }).click();
  await expect(panel).not.toBeVisible();
  await expect(page).toHaveURL(/\/profil\/punkty$/);
  await expect(page.locator('main')).toContainText('1 420');
  await header.getByRole('button', { name: 'Otwórz panel serii' }).click();
  panel = page.getByRole('dialog', { name: 'Twoja seria · demo' });
  await expect(panel).toContainText('126');
  await panel.getByRole('link', { name: 'Szczegóły serii', exact: true }).click();
  await expect(page.locator('main')).toContainText('126');
  await header.getByRole('button', { name: 'Otwórz powiadomienia' }).click();
  panel = page.getByRole('dialog', { name: 'Powiadomienia · demo' });
  await expect(panel).toContainText('pusty podgląd');
  await page.mouse.click(260, 100);
  await expect(panel).not.toBeVisible();
  await expect(page).toHaveURL(/\/profil\/seria$/);
  await header.getByRole('button', { name: /Menu użytkownika/ }).click();
  panel = page.getByRole('dialog', { name: 'Twoja droga · demo' });
  await expect(panel.getByRole('link')).toHaveCount(4);
  await panel.getByRole('link', { name: 'Mój profil', exact: true }).click();
  await expect(page.locator('main')).toContainText('Wariat01');
  await expect(page.locator('main')).toContainText('1 420');
  await expect(page.locator('main')).toContainText('126');
  await header.getByRole('button', { name: /Menu użytkownika/ }).click();
  await page.getByRole('button', { name: 'Wyloguj — zakończ podgląd' }).click();
  await expect(header.getByRole('link', { name: 'Zaloguj', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Twoje miejsce w społeczności' })).toBeVisible();
});
test('guest invitations are contextual and preview never stores credentials or sends mutations', async ({
  page,
}) => {
  await seed(page);
  await page.goto('/');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByTestId('portal-header')).not.toContainText('1 420');
  await page.getByRole('button', { name: 'Dołącz po swoje PS', exact: true }).click();
  const join = page.getByRole('dialog', { name: 'Dobre rzeczy robimy razem' });
  await expect(join).toContainText('odbierania Punktów Stylu');
  await join.getByRole('button', { name: 'Wróć do przeglądania' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/ustawienia');
  const mutations: string[] = [];
  page.on('request', (req) => {
    if (req.method() !== 'GET' || req.headers()['authorization']) mutations.push(req.url());
  });
  await page.getByLabel('Podgląd deweloperski — fikcyjne dane').selectOption('member');
  await expect(
    page.getByTestId('portal-header').getByRole('button', { name: /Menu użytkownika/ }),
  ).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['dw-appearance-v1']);
  expect(mutations).toEqual([]);
  await page.reload();
  await expect(
    page.getByTestId('portal-header').getByRole('link', { name: 'Zaloguj', exact: true }),
  ).toBeVisible();
  await page.goto('/logowanie');
  await expect(page.locator('main input')).toHaveCount(0);
});
test('all four appearances fit nine widths, keep controls uncovered and reserve the mobile footer', async ({
  page,
}) => {
  test.setTimeout(120000);
  for (const skin of skins)
    for (const theme of themes) {
      await appearance(page, skin, theme);
      for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await noOverflow(page);
        if (width >= 768)
          await expect
            .poll(() =>
              page
                .locator('main')
                .evaluate(
                  (el) =>
                    el.getBoundingClientRect().left -
                    document.querySelector('.desktop-sidebar')!.getBoundingClientRect().right,
                ),
            )
            .toBeGreaterThanOrEqual(0);
        await page.evaluate(() => scrollTo(0, 0));
        expect(
          await page
            .getByTestId('portal-header')
            .locator('button:visible')
            .evaluateAll((buttons) =>
              buttons.every((button) => {
                const r = button.getBoundingClientRect();
                const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
                return hit === button || (hit && button.contains(hit));
              }),
            ),
        ).toBe(true);
        await expect(page.getByTestId('portal-environment')).toHaveCSS('pointer-events', 'none');
        if (skin === 'gaming')
          await expect(page.getByTestId('portal-environment').locator('img')).toHaveCount(0);
        if (width < 768) {
          await page.locator('.portal-footer').scrollIntoViewIfNeeded();
          expect(
            await page
              .locator('.portal-footer')
              .evaluate(
                (el) =>
                  el.getBoundingClientRect().bottom <=
                  document.querySelector('.mobile-navigation')!.getBoundingClientRect().top,
              ),
          ).toBe(true);
        }
      }
    }
});
test('appearance changes and natural solar keep the same route and layout instance', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-06-21T12:00:00Z') });
  await page.goto('/ustawienia');
  const layout = page.getByTestId('portal-layout');
  await layout.evaluate((el) => el.setAttribute('data-instance-check', 'same'));
  const skin = page.getByRole('combobox', { name: 'Skórka', exact: true });
  const theme = page.getByRole('combobox', { name: 'Motyw', exact: true });
  await expect(theme).toHaveValue('solar');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await skin.selectOption('gaming');
  await expect(theme).toHaveValue('solar');
  await expect(page).toHaveURL(/\/ustawienia$/);
  await page.clock.setSystemTime(new Date('2026-06-21T22:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await theme.selectOption('light');
  await expect(skin).toHaveValue('gaming');
  await expect(layout).toHaveAttribute('data-instance-check', 'same');
  await page.reload();
  await expect(skin).toHaveValue('gaming');
  await expect(theme).toHaveValue('light');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Otwórz menu', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Nasz świat' })).toHaveCSS(
    'animation-name',
    'none',
  );
});
test('long demo names, large balances and long streaks remain readable without overflow', async ({
  page,
}) => {
  await page.route('**/src/demo/fixtures.ts', async (route) => {
    const response = await route.fetch();
    const source = (await response.text())
      .replaceAll('Wariat01', 'BardzoDlugaNazwaUzytkownikaSprawdzajacaUklad')
      .replace('points: 1420', 'points: 999999999')
      .replace('streakDays: 126', 'streakDays: 100000');
    await route.fulfill({ response, body: source });
  });
  await page.goto('/?podglad=uzytkownik');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await noOverflow(page);
    await expect(page.getByTestId('portal-header')).toContainText('999 999 999');
    await expect(page.getByTestId('portal-header')).toContainText('100 000');
  }
});
test('portal skip link, touch navigation and 200 percent reflow remain usable', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    await page.goto('/?podglad=uzytkownik');
    await ready(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await page.getByRole('button', { name: 'Otwórz menu', exact: true }).tap();
    await page.getByRole('dialog').getByRole('link', { name: 'Pomagamy', exact: true }).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pomagamy');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    // 1440 physical pixels at 200% zoom expose 720 CSS pixels: verify that reflow.
    await page.setViewportSize({ width: 720, height: 450 });
    await noOverflow(page);
    await page.getByRole('button', { name: 'Więcej', exact: true }).tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('link', { name: 'Ustawienia', exact: true }).tap();
    await expect(page.getByRole('combobox', { name: 'Motyw', exact: true })).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await noOverflow(page);
    await expect(page.getByRole('combobox', { name: 'Motyw', exact: true })).toBeEnabled();
  } finally {
    await context.close();
  }
});
test('record the portal, navigation, guest view and panels as real screenshots', async ({
  page,
}) => {
  test.setTimeout(120000);
  await mkdir(shots, { recursive: true });
  for (const skin of skins)
    for (const theme of themes) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await appearance(page, skin, theme);
      if (await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).count())
        await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).click();
      await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '240px');
      await ready(page);
      await page.screenshot({
        animations: 'disabled',
        path: `${shots}/desktop-${skin}-${theme}-expanded.png`,
      });
      await page.getByRole('button', { name: 'Zwiń menu', exact: true }).click();
      await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
      await page.screenshot({
        animations: 'disabled',
        path: `${shots}/desktop-${skin}-${theme}-collapsed.png`,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await ready(page);
      await page.screenshot({
        animations: 'disabled',
        path: `${shots}/mobile-${skin}-${theme}.png`,
      });
      await page.getByRole('button', { name: 'Otwórz menu', exact: true }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.screenshot({
        animations: 'disabled',
        path: `${shots}/drawer-${skin}-${theme}.png`,
      });
      await page.keyboard.press('Escape');
    }
  await appearance(page, 'adventure', 'light');
  for (const width of [320, 768, 1920]) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    await ready(page);
    await page.screenshot({ animations: 'disabled', path: `${shots}/width-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  if (await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).count())
    await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).click();
  for (const [button, name] of [
    ['Otwórz portfel Punktów Stylu', 'wallet'],
    ['Otwórz panel serii', 'streak'],
    ['Menu użytkownika Wariat01 — demo', 'avatar'],
  ]) {
    await page.getByRole('button', { name: button!, exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({ animations: 'disabled', path: `${shots}/panel-${name}.png` });
    await page.keyboard.press('Escape');
  }
  await page.goto('/ustawienia?podglad=uzytkownik');
  await ready(page);
  await page.screenshot({ animations: 'disabled', path: `${shots}/settings.png` });
  await page.goto('/wyzwanie?podglad=uzytkownik');
  await ready(page);
  await page.screenshot({ animations: 'disabled', path: `${shots}/subpage.png` });
  await page.goto('/');
  await ready(page);
  await page.screenshot({ animations: 'disabled', path: `${shots}/guest-desktop.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ animations: 'disabled', path: `${shots}/guest-mobile.png` });
  await page.getByRole('button', { name: 'Dołącz po swoje PS', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await ready(page);
  await page.screenshot({ animations: 'disabled', path: `${shots}/join-invitation.png` });
});
