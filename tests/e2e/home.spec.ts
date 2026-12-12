import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const shots = 'test-results/stage-01c-regression';
const mobileOrder = [
  'hero',
  'reward',
  'streak',
  'ranking',
  'challenge',
  'charity',
  'video',
  'activity',
  'news',
  'market',
  'ideas',
];
const desktopOrder = [
  'hero',
  'reward',
  'streak',
  'challenge',
  'ranking',
  'charity',
  'video',
  'activity',
  'news',
  'market',
  'ideas',
];
const card = (page: Page, id: string) => page.locator(`[data-home-section="${id}"]`);
async function seed(page: Page, skin = 'adventure', theme = 'light') {
  await page.addInitScript(
    ({ skin, theme }) => {
      if (!localStorage.getItem('dw-appearance-v1'))
        localStorage.setItem('dw-appearance-v1', JSON.stringify({ version: 1, skin, theme }));
    },
    { skin, theme },
  );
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
async function ready(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('[data-home-section]')).toHaveCount(11);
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
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  await noOverflow(page);
}
async function capture(page: Page, name: string, fullPage = true) {
  await ready(page);
  await mkdir(shots, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage, animations: 'disabled' });
}
async function homeLink(page: Page) {
  await page
    .getByTestId('desktop-sidebar')
    .getByRole('link', { name: /— strona główna/ })
    .click();
}
async function settings(page: Page) {
  await page.getByRole('link', { name: 'Ustawienia wyglądu', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ustawienia');
}
async function developerControls(page: Page) {
  await settings(page);
  await page
    .getByText('Scenariusze strony głównej — narzędzia deweloperskie', { exact: true })
    .click();
}

for (const skin of ['adventure', 'gaming'])
  for (const theme of ['light', 'dark']) {
    test(`${skin}/${theme}: full desktop and mobile, correct landscape, order and reward above fold`, async ({
      page,
    }) => {
      const errors: string[] = [];
      const mutations: string[] = [];
      const external: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('request', (request) => {
        if (!['GET', 'HEAD'].includes(request.method())) mutations.push(request.url());
        if (
          !request.url().startsWith('http://127.0.0.1:5173') &&
          !request.url().startsWith('data:')
        )
          external.push(request.url());
      });
      await seed(page, skin, theme);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto('/?podglad=uzytkownik');
      await ready(page);
      expect(
        await page
          .locator('[data-home-section]')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-home-section'))),
      ).toEqual(desktopOrder);
      await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '240px');
      const landscape =
        skin === 'gaming'
          ? `gaming-landscape-${theme}`
          : `landscape-${theme === 'light' ? 'day' : 'night'}`;
      await expect(card(page, 'hero').locator('img.is-visible')).toHaveAttribute(
        'src',
        new RegExp(landscape),
      );
      const daily = await page.getByTestId('daily-activity-module').boundingBox();
      const challenge = await card(page, 'challenge').boundingBox();
      expect(Math.abs(daily!.y - challenge!.y)).toBeLessThan(2);
      expect(daily!.width / challenge!.width).toBeGreaterThan(1.7);
      await capture(page, `desktop-${skin}-${theme}`);
      await page.setViewportSize({ width: 390, height: 844 });
      await ready(page);
      expect(
        await page
          .locator('[data-home-section]')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-home-section'))),
      ).toEqual(mobileOrder);
      const reward = page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true });
      const box = await reward.boundingBox();
      const bottom = await page.getByRole('navigation', { name: 'Dolna nawigacja' }).boundingBox();
      expect(box!.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThan(bottom!.y);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await capture(page, `mobile-${skin}-${theme}-first`, false);
      await capture(page, `mobile-${skin}-${theme}`);
      await card(page, 'ideas').getByRole('link').scrollIntoViewIfNeeded();
      const last = await card(page, 'ideas').getByRole('link').boundingBox();
      expect(last!.y + last!.height).toBeLessThan(bottom!.y);
      expect(errors).toEqual([]);
      expect(mutations).toEqual([]);
      expect(external).toEqual([]);
    });
  }

test('claim once synchronizes header, panels, profile, history, streak and own ranking; SPA and skin preserve state', async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?podglad=uzytkownik');
  const mutations: string[] = [];
  page.on('request', (request) => {
    if (request.method() !== 'GET' || request.headers()['authorization'])
      mutations.push(request.url());
  });
  await capture(page, 'reward-before');
  await page
    .getByTestId('daily-activity-module')
    .screenshot({ path: `${shots}/module-before.png`, animations: 'disabled' });
  await page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }).evaluate((node) => {
    (node as HTMLButtonElement).click();
    (node as HTMLButtonElement).click();
  });
  await expect(card(page, 'reward').getByRole('status')).toContainText('Odebrano +2 PS');
  await expect(page.getByRole('button', { name: 'Nagroda odebrana', exact: true })).toBeDisabled();
  const header = page.getByTestId('portal-header');
  await expect(header).toContainText('1 422');
  await expect(header).toContainText('127');
  await expect(card(page, 'ranking').locator('[data-user-id="demo-user"]')).toContainText('1 652');
  await capture(page, 'reward-after');
  await page
    .getByTestId('daily-activity-module')
    .screenshot({ path: `${shots}/module-after.png`, animations: 'disabled' });
  await header.getByRole('button', { name: 'Otwórz portfel Punktów Stylu' }).click();
  const wallet = page.getByRole('dialog', { name: 'Twój portfel · demo' });
  await expect(wallet).toContainText('1 422');
  await wallet.getByRole('link', { name: 'Historia Punktów Stylu', exact: true }).click();
  await expect(page.locator('main')).toContainText('1 422');
  await header.getByRole('button', { name: 'Otwórz panel serii' }).click();
  const streak = page.getByRole('dialog', { name: 'Twoja seria · demo' });
  await expect(streak).toContainText('127');
  await streak.getByRole('link', { name: 'Szczegóły serii', exact: true }).click();
  await expect(page.locator('main')).toContainText('127');
  await header.getByRole('button', { name: /Menu użytkownika/ }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Mój profil' }).click();
  await expect(page.locator('main')).toContainText('1 422');
  await expect(page.locator('main')).toContainText('127');
  await settings(page);
  await page.getByRole('combobox', { name: 'Skórka', exact: true }).selectOption('gaming');
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).selectOption('dark');
  await homeLink(page);
  await expect(page.getByRole('button', { name: 'Nagroda odebrana', exact: true })).toBeDisabled();
  await expect(header).toContainText('1 422');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['dw-appearance-v1']);
  expect(mutations).toEqual([]);
  await developerControls(page);
  await page.getByRole('button', { name: 'Zresetuj bieżący scenariusz' }).click();
  await homeLink(page);
  await expect(header).toContainText('1 420');
  await expect(header).toContainText('126');
  await expect(
    page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }),
  ).toBeEnabled();
});

test('guest has public data, no personal numbers or automatic invitation; invitation restores focus', async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByTestId('portal-header')).not.toContainText('1 420');
  await expect(card(page, 'ranking').locator('[data-user-id="demo-user"]')).toHaveCount(0);
  await expect(card(page, 'streak')).not.toContainText('126');
  await expect(card(page, 'ranking').getByRole('listitem')).toHaveCount(3);
  await capture(page, 'guest-desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, 'guest-mobile');
  const join = page.getByRole('button', { name: 'Dołącz po swoje PS' });
  await join.click();
  await expect(page.getByRole('dialog')).toContainText('odbierania Punktów Stylu');
  await page.keyboard.press('Escape');
  await expect(join).toBeFocused();
});

for (const scenario of [
  'new',
  'broken',
  'protected',
  'claim-error',
  'empty',
  'partial',
  'section-error',
  'section-loading',
  'reward-loading',
] as const) {
  test(`deterministic scenario ${scenario} with real retry and screenshot`, async ({ page }) => {
    await seed(page);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/?podglad=uzytkownik&scenariusz=${scenario}`);
    await ready(page);
    const reward = card(page, 'reward');
    const streak = card(page, 'streak');
    if (scenario === 'new') {
      await expect(streak.locator('.streak-number')).toContainText('0');
      await expect(reward).toContainText('Pierwszy krok');
    }
    if (scenario === 'broken') {
      await expect(streak.locator('[data-day-state="missed"]')).toHaveCount(1);
      await expect(streak).toContainText('31');
    }
    if (scenario === 'protected') {
      await expect(streak.locator('[data-day-state="protected"]')).toHaveCount(1);
      await expect(streak.locator('img')).toHaveAttribute('src', /streak-shield/);
    }
    if (scenario === 'claim-error') {
      await reward.getByRole('button').click();
      await expect(reward.getByRole('status')).toContainText('Saldo i seria pozostały bez zmian');
      await expect(page.getByTestId('portal-header')).toContainText('1 420');
    }
    if (scenario === 'empty') {
      await expect(page.locator('.home-state')).toHaveCount(8);
      await expect(card(page, 'ranking').getByRole('listitem')).toHaveCount(0);
    }
    if (scenario === 'partial') {
      await expect(card(page, 'ranking').getByRole('listitem')).toHaveCount(2);
      await expect(card(page, 'challenge')).toContainText('Brak danych');
      await expect(card(page, 'charity').getByRole('progressbar')).toHaveCount(0);
      await expect(card(page, 'video')).toContainText('Miniatura niedostępna');
    }
    if (scenario === 'section-error') {
      await expect(card(page, 'ranking')).toContainText('Nie udało');
      await expect(card(page, 'charity')).toContainText('62%');
    }
    if (scenario === 'section-loading') {
      await expect(card(page, 'video')).toHaveAttribute('aria-busy', 'true');
      await expect(card(page, 'ranking').getByRole('listitem')).toHaveCount(3);
    }
    if (scenario === 'reward-loading') {
      await expect(reward.getByRole('button')).toBeDisabled();
      await expect(reward).toHaveAttribute('aria-busy', 'true');
    }
    await capture(page, `state-${scenario}`);
    if (['new', 'broken', 'protected', 'claim-error', 'reward-loading'].includes(scenario))
      await page
        .getByTestId('daily-activity-module')
        .screenshot({ path: `${shots}/module-${scenario}.png`, animations: 'disabled' });
    if (scenario === 'claim-error') {
      await reward.getByRole('button').click();
      await expect(reward).toContainText('Odebrano +2 PS');
      await expect(page.getByTestId('portal-header')).toContainText('1 422');
    }
    if (scenario === 'section-error') {
      await card(page, 'ranking').getByRole('button', { name: 'Spróbuj ponownie' }).click();
      await expect(card(page, 'ranking').getByRole('listitem')).toHaveCount(3);
      await expect(card(page, 'charity')).toContainText('62%');
    }
  });
}

test('developer controls expose independent section and domain states; safe configured video opens a new tab', async ({
  page,
  context,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/?podglad=uzytkownik');
  await developerControls(page);
  await page
    .getByRole('combobox', { name: 'Scenariusz strony głównej', exact: true })
    .selectOption('partial');
  await page.getByRole('combobox', { name: 'Wariant rankingu' }).selectOption('top');
  await page.getByRole('combobox', { name: 'Wariant wyzwania' }).selectOption('complete');
  await page.getByRole('combobox', { name: 'Wariant pomagania' }).selectOption('exceeded');
  await page.getByRole('combobox', { name: 'Sekcja', exact: true }).selectOption('news');
  await page.getByRole('combobox', { name: 'Stan danych', exact: true }).selectOption('error');
  await page.getByRole('button', { name: 'Zastosuj stan sekcji' }).click();
  await page
    .getByRole('textbox', { name: 'Adres materiału' })
    .fill('https://www.youtube.com/watch?v=fixture_123');
  await page.getByRole('checkbox', { name: 'Pokaż ilustrację miniatury' }).uncheck();
  await page.getByRole('button', { name: 'Zastosuj podgląd filmu' }).click();
  await homeLink(page);
  await expect(card(page, 'ranking').locator('[data-user-id="demo-user"]')).toHaveCount(1);
  await expect(card(page, 'ranking').locator('.is-own')).toContainText('3 000');
  await expect(card(page, 'challenge')).toContainText('10 / 10');
  await expect(card(page, 'charity')).toContainText('125%');
  await expect(card(page, 'charity').getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '100',
  );
  await expect(card(page, 'news')).toContainText('Nie udało');
  await card(page, 'news').getByRole('button').click();
  await expect(card(page, 'news')).toContainText('Nasze miejsce nabiera kształtu');
  const link = card(page, 'video').getByRole('link');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link).toHaveAttribute('target', '_blank');
  await context.route('https://www.youtube.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Controlled test destination</title>' }),
  );
  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe('https://www.youtube.com/watch?v=fixture_123');
  expect(await popup.evaluate(() => window.opener)).toBeNull();
  await popup.close();
});

test('nine widths, expanded/collapsed sidebar, long content, short landscape and 200% text', async ({
  page,
}) => {
  test.setTimeout(120000);
  await seed(page);
  await page.goto('/?podglad=uzytkownik&scenariusz=long');
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await ready(page);
    await expect(card(page, 'hero')).toContainText('BardzoDługaNazwa');
    await expect(page.getByTestId('portal-header')).toContainText('999 999 999');
    if (width >= 1280) {
      await page.getByRole('button', { name: 'Zwiń menu', exact: true }).click();
      await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
      await noOverflow(page);
      await page.getByRole('button', { name: 'Rozwiń menu', exact: true }).click();
      await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '240px');
    }
  }
  for (const viewport of [
    { width: 844, height: 390 },
    { width: 390, height: 360 },
  ]) {
    await page.setViewportSize(viewport);
    await ready(page);
  }
  await page.setViewportSize({ width: 720, height: 500 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await noOverflow(page);
  await page
    .getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true })
    .scrollIntoViewIfNeeded();
  await expect(
    page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }),
  ).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
  });
  await page.goto('/?podglad=uzytkownik');
  for (const width of [320, 768, 1920]) {
    await page.setViewportSize({ width, height: width < 1000 ? 844 : 1080 });
    await capture(page, `width-${width}`);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Zwiń menu', exact: true }).click();
  await expect(page.getByTestId('desktop-sidebar')).toHaveCSS('width', '72px');
  await capture(page, 'desktop-collapsed');
});

test('keyboard order follows mobile sections, focus is visible and reduced motion remains usable', async ({
  page,
}) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?podglad=uzytkownik');
  await ready(page);
  await page.getByRole('heading', { level: 1 }).focus();
  const expected = [
    card(page, 'reward').getByRole('button'),
    card(page, 'streak').getByRole('link'),
    card(page, 'ranking').getByRole('link'),
    card(page, 'challenge').getByRole('link'),
    card(page, 'charity').getByRole('link'),
    card(page, 'news').getByRole('link'),
    card(page, 'market').getByRole('link'),
    card(page, 'ideas').getByRole('link'),
  ];
  for (const target of expected) {
    await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
    await expect(target).not.toHaveCSS('outline-style', 'none');
  }
  await card(page, 'reward').getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(card(page, 'reward').getByRole('status')).toContainText('Odebrano');
  await noOverflow(page);
});

test('Warsaw solar cycle changes hero without resetting a claimed reward', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-06-21T12:00:00+02:00') });
  await seed(page, 'gaming', 'solar');
  await page.goto('/?podglad=uzytkownik');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Odbierz Punkty Stylu', exact: true }).click();
  await page.clock.setSystemTime(new Date('2026-06-21T23:00:00+02:00'));
  await page.clock.runFor(61000);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(card(page, 'hero').locator('img.is-visible')).toHaveAttribute(
    'src',
    /gaming-landscape-dark/,
  );
  await expect(card(page, 'reward').getByRole('button')).toBeDisabled();
  await expect(page.getByTestId('portal-header')).toContainText('1 422');
});
