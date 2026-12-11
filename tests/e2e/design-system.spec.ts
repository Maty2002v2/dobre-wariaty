import { expect, test, type Locator, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const choices = ['adventure', 'gaming'] as const;
const themes = ['light', 'dark'] as const;
async function appearance(page: Page, skin: string, theme: string) {
  await page.getByRole('combobox', { name: 'Skórka', exact: true }).first().selectOption(skin);
  await page.getByRole('combobox', { name: 'Motyw', exact: true }).first().selectOption(theme);
  await expect(page.locator('html')).toHaveAttribute('data-skin', skin);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('html')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).toHaveCSS('pointer-events', 'auto');
}
async function seed(page: Page, skin: string, theme: string) {
  await page.addInitScript(
    ({ skin, theme }) => {
      localStorage.setItem('dw-appearance-v1', JSON.stringify({ version: 1, skin, theme }));
    },
    { skin, theme },
  );
}
async function readyImages(page: Page) {
  await expect
    .poll(() =>
      page.locator('img:visible').evaluateAll((images) =>
        images.every((image) => {
          const img = image as HTMLImageElement;
          const box = img.getBoundingClientRect();
          return box.bottom < 0 || box.top > innerHeight || (img.complete && img.naturalWidth > 0);
        }),
      ),
    )
    .toBe(true);
}
const screenshots = 'test-results/stage-01a-regression';
async function loadSectionImages(section: Locator) {
  for (const img of await section.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
}

test('all four combinations fit 320, 390, 768, 1024 and 1440 px; record eight previews', async ({
  page,
}) => {
  test.setTimeout(120000);
  await mkdir(screenshots, { recursive: true });
  await page.goto('/design-system');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Galeria systemu wizualnego');
  for (const skin of choices)
    for (const theme of themes) {
      await appearance(page, skin, theme);
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
        await expect
          .poll(() =>
            page.evaluate(
              () =>
                Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) -
                innerWidth,
            ),
          )
          .toBeLessThanOrEqual(0);
        await page.locator('#environment').scrollIntoViewIfNeeded();
        const scene = page.getByTestId('environment-scene');
        await expect(scene).toBeVisible();
        await expect
          .poll(() => scene.evaluate((el) => el.scrollWidth - el.clientWidth))
          .toBeLessThanOrEqual(0);
        // The foreground and foliage must stay outside the actual cards, not just ignore pointer events.
        if (skin === 'adventure') {
          expect(
            await scene.evaluate((el) => {
              const cards = [...el.querySelectorAll('.base-card')].map((node) =>
                node.getBoundingClientRect(),
              );
              const art = [...el.querySelectorAll('.environment-corner, .environment-foliage')].map(
                (node) => node.getBoundingClientRect(),
              );
              return cards.every((card) =>
                art.every(
                  (box) =>
                    card.right <= box.left ||
                    card.left >= box.right ||
                    card.bottom <= box.top ||
                    card.top >= box.bottom,
                ),
              );
            }),
          ).toBe(true);
        }
        if (width === 390 || width === 1440) {
          await page.evaluate(() => scrollTo(0, 0));
          await readyImages(page);
          await page.screenshot({ path: `${screenshots}/${skin}-${theme}-${width}.png` });
        }
      }
    }
});

test('skin and theme persist independently; early bootstrap works without Vue', async ({
  page,
}) => {
  await page.goto('/design-system');
  await appearance(page, 'gaming', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'gaming');
  await expect(page.getByRole('combobox', { name: 'Motyw', exact: true }).first()).toHaveValue(
    'dark',
  );
  await page
    .getByRole('combobox', { name: 'Skórka', exact: true })
    .first()
    .selectOption('adventure');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.route('**/src/main.ts', (route) => route.abort());
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'adventure');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#app')).toBeEmpty();
});

test('legacy preference migrates and survives reload', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dw-theme', 'dark'));
  await page.goto('/design-system/fundament');
  await expect(page.getByLabel('Motyw')).toHaveValue('dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('dw-appearance-v1') ?? '{}')),
  ).toEqual({ version: 1, skin: 'adventure', theme: 'dark' });
});

test('modal traps keyboard focus, restores it, locks scrolling and stays above scenery', async ({
  page,
}) => {
  await page.goto('/design-system');
  const opener = page.getByRole('button', { name: 'Otwórz modal', exact: true });
  await opener.click();
  const modal = page.getByRole('dialog', { name: 'Przykładowe okno' });
  await expect(modal).toBeVisible();
  await expect(modal.getByLabel('Zamknij okno')).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    expect(await modal.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Shift+Tab');
  expect(await modal.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(modal).not.toBeVisible();
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  await page.getByRole('button', { name: 'Otwórz okno nad otoczeniem' }).click();
  const overlay = page.getByRole('dialog', { name: 'Interfejs ponad otoczeniem' });
  await expect(overlay).toBeVisible();
  expect(
    await overlay.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return el.contains(
        document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
      );
    }),
  ).toBe(true);
  await overlay.getByRole('button', { name: 'Zamknij podgląd' }).click();
});

test('tooltip opens on keyboard focus, closes with Escape and works with touch', async ({
  browser,
  page,
}) => {
  await page.goto('/design-system');
  const trigger = page.getByRole('button', { name: 'Jak działa wskazówka?' });
  await trigger.hover();
  await page.getByRole('tooltip').hover();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await trigger.focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).not.toBeVisible();
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const touch = await context.newPage();
  try {
    await touch.goto('/design-system');
    await touch.getByRole('button', { name: 'Jak działa wskazówka?' }).tap();
    await expect(touch.getByRole('tooltip')).toBeVisible();
    await touch.locator('#components h3').last().tap();
    await expect(touch.getByRole('tooltip')).not.toBeVisible();
  } finally {
    await context.close();
  }
});

test('environment switches decoded pairs without layout jumps and preserves interactions', async ({
  page,
}) => {
  await seed(page, 'adventure', 'light');
  await page.goto('/design-system');
  await page.getByTestId('environment-scene').scrollIntoViewIfNeeded();
  const scene = page.getByTestId('environment-scene');
  await expect(scene.locator('.paired-artwork img')).toHaveCount(4);
  await readyImages(page);
  const before = await scene.boundingBox();
  const topBefore = await scene.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await scene.screenshot({ path: `${screenshots}/environment-day.png` });
  await page.getByRole('button', { name: 'Pokaż maskotkę za skałą' }).click();
  await expect(scene.locator('.demo-character')).toHaveClass(/is-revealed/);
  await page.getByRole('button', { name: 'Przełącz dzień / noc' }).click();
  await expect(scene.locator('img.is-visible[data-artwork="dark"]')).toHaveCount(4);
  await expect(scene.locator('img.is-visible').first()).toHaveCSS('opacity', '1');
  const after = await scene.boundingBox();
  expect(after?.width).toBe(before?.width);
  expect(after?.height).toBe(before?.height);
  // Compare document coordinates because clicking controls may scroll the page.
  expect(await scene.evaluate((el) => el.getBoundingClientRect().top + scrollY)).toBeCloseTo(
    topBefore,
    1,
  );
  await readyImages(page);
  await scene.screenshot({ path: `${screenshots}/environment-night.png` });
  await scene.getByRole('button', { name: 'Test kliknięcia: 0' }).click();
  await expect(scene.getByRole('button', { name: 'Test kliknięcia: 1' })).toBeVisible();
  await page.getByLabel('Pokaż dekoracje').uncheck();
  await expect(scene.locator('.environment-corner')).toHaveCount(0);
  await page.getByLabel('Pokaż dekoracje').check();
  await expect(scene.locator('.environment-corner')).toHaveCount(2);
});

test('gaming does not download forest decorations and initial night has no day transition', async ({
  page,
}) => {
  const files: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'image') files.push(request.url());
  });
  await seed(page, 'gaming', 'dark');
  await page.goto('/design-system');
  await page.getByTestId('environment-scene').scrollIntoViewIfNeeded();
  await expect(page.locator('.energy-field')).toBeVisible();
  expect(files.filter((file) => /(?:corner-bottom|foliage-top).*\.webp/.test(file))).toEqual([]);
  await page
    .getByRole('combobox', { name: 'Skórka', exact: true })
    .first()
    .selectOption('adventure');
  const scene = page.getByTestId('environment-scene');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.locator('.paired-artwork img')).toHaveCount(4);
  await expect(scene.locator('[data-artwork="light"]')).toHaveCount(0);
  await expect(scene.locator('img.is-visible[data-artwork="dark"]')).toHaveCount(4);
});

test('all 39 graphics decode; gallery has no runtime or failed image requests', async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400 && /\.webp/.test(response.url())) errors.push(response.url());
  });
  await seed(page, 'adventure', 'light');
  await page.goto('/design-system');
  const sources = new Set<string>();
  for (const theme of themes) {
    await appearance(page, 'adventure', theme);
    for (const section of [
      'brand',
      'currency',
      'items',
      'awards',
      'examples',
      'solar',
      'environment',
      'home-landscapes',
    ]) {
      await page.locator(`#${section}`).scrollIntoViewIfNeeded();
      await page.locator(`#${section} img`).evaluateAll(async (images) => {
        await Promise.all(
          images.map(async (node) => {
            const img = node as HTMLImageElement;
            img.loading = 'eager';
            await img.decode();
          }),
        );
      });
    }
    await expect(
      page.getByTestId('environment-scene').locator(`img.is-visible[data-artwork="${theme}"]`),
    ).toHaveCount(4);
    const loaded = await page
      .locator('img')
      .evaluateAll((images) =>
        images
          .filter(
            (img): img is HTMLImageElement =>
              img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0,
          )
          .map((img) => img.currentSrc),
      );
    loaded.forEach((url) =>
      sources.add(
        url
          .replace(/-\d+\.webp.*$/, '')
          .split('/')
          .pop() ?? '',
      ),
    );
  }
  expect([...sources].filter(Boolean).length).toBe(39);
  expect(errors).toEqual([]);
});

test('solar preview is local, exact boundaries work, leaving the gallery ends simulation', async ({
  page,
}) => {
  const apiRequests: string[] = [];
  await seed(page, 'gaming', 'dark');
  await page.goto('/design-system');
  page.on('request', (request) => {
    if (request.url().includes('/api/')) apiRequests.push(request.url());
  });
  const storage = await page.evaluate(() => localStorage.getItem('dw-appearance-v1'));
  await page.getByRole('button', { name: 'Letni dzień' }).click();
  await expect(page.getByTestId('solar-preview')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Przed wschodem' }).click();
  await expect(page.getByTestId('solar-preview')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'W chwili wschodu' }).click();
  await expect(page.getByTestId('solar-preview')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Przed zachodem' }).click();
  await expect(page.getByTestId('solar-preview')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'W chwili zachodu' }).click();
  await expect(page.getByTestId('solar-preview')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('dw-appearance-v1'))).toBe(storage);
  expect(apiRequests).toEqual([]);
  await page.getByRole('link', { name: 'Strona startowa', exact: true }).click();
  await page.getByRole('link', { name: /Otwórz galerię/ }).click();
  await expect(page.getByRole('button', { name: 'Zakończ symulację' })).toHaveCount(0);
});

test('solar uses the Warsaw date in distant device timezones and refreshes after sleep', async ({
  browser,
}) => {
  for (const timezoneId of ['America/Los_Angeles', 'Asia/Tokyo']) {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    try {
      await page.clock.install({ time: new Date('2026-06-21T22:30:00Z') });
      await page.goto('/design-system');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('#solar time')).toHaveText('2026-06-22 · 00:30');
      await page.clock.setSystemTime(new Date('2026-12-21T11:00:00Z'));
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(page.locator('#solar time')).toHaveText('2026-12-21 · 12:00');
      await page.clock.setSystemTime(new Date('2026-12-21T20:00:00Z'));
      await page.clock.runFor(30001);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    } finally {
      await context.close();
    }
  }
});

test('coin starts only on request, displays an unmirrored reverse and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/design-system');
  const coin = page.locator('.coin-rotation');
  await expect(coin).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Uruchom obrót' }).click();
  await expect(coin).not.toHaveCSS('animation-name', 'none');
  await readyImages(page);
  await page
    .locator('.coin-demo')
    .screenshot({ path: `${screenshots}/coin-rotation.png`, animations: 'allow' });
  await expect(page.locator('.coin-rim')).toHaveCount(48);
  // Freeze the real running animation at 90°, without replacing its transforms.
  await coin.evaluate((el) => {
    const animation = el.getAnimations()[0];
    if (!animation) throw new Error('Missing coin animation');
    animation.pause();
    animation.currentTime = 875;
  });
  expect(
    await page
      .locator('.coin-rim')
      .evaluateAll((edges) => Math.max(...edges.map((el) => el.getBoundingClientRect().width))),
  ).toBeGreaterThan(10);
  await page
    .locator('.coin-demo')
    .screenshot({ path: `${screenshots}/coin-edge.png`, animations: 'allow' });
  await coin.evaluate((el) => {
    const animation = el.getAnimations()[0];
    if (animation) animation.currentTime = 700;
  });
  await page
    .locator('.coin-demo')
    .screenshot({ path: `${screenshots}/coin-edge-oblique.png`, animations: 'allow' });
  await page.getByRole('button', { name: 'Zatrzymaj obrót' }).click();
  await expect(coin).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Pokaż rewers' }).click();
  await expect(coin).toHaveClass(/shows-back/);
  await expect(page.locator('.coin-face').first()).toHaveCSS('backface-visibility', 'hidden');
  await expect(page.locator('.coin-stage')).toHaveAttribute('aria-label', 'Rewers monety — TJM');
  // 180° parent + 180° reverse = 360°, preserving the orientation of TJM.
  await expect(coin).toHaveCSS(
    'transform',
    'matrix3d(-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1)',
  );
  await readyImages(page);
  await page.locator('.coin-demo').screenshot({ path: `${screenshots}/coin-reverse.png` });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: 'Uruchom obrót' })).toBeDisabled();
  await expect(coin).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Pokaż awers' }).click();
  await expect(page.locator('.coin-stage')).toHaveAttribute(
    'aria-label',
    'Awers monety — kapucynka',
  );
  await page.locator('.coin-demo').screenshot({ path: `${screenshots}/coin-front.png` });
  await page.getByTestId('environment-scene').scrollIntoViewIfNeeded();
  await expect(page.locator('.environment-corner img').first()).toHaveCSS(
    'transition-duration',
    '0s',
  );
});

test('semantic text and button color pairs meet WCAG AA in all combinations', async ({ page }) => {
  await page.goto('/design-system');
  for (const skin of choices)
    for (const theme of themes) {
      await appearance(page, skin, theme);
      const violations = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        const color = (token: string) => style.getPropertyValue(`--${token}`).trim();
        const rgb = (hex: string) =>
          [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
        const luminance = (hex: string) =>
          rgb(hex)
            .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4))
            .reduce((sum, n, index) => sum + n * ([0.2126, 0.7152, 0.0722][index] ?? 0), 0);
        const ratio = (a: string, b: string) => {
          const x = luminance(a);
          const y = luminance(b);
          return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
        };
        const errors: string[] = [];
        const check = (a: string, b: string, label: string) => {
          const value = ratio(a, b);
          if (!Number.isFinite(value) || value < 4.5) errors.push(`${label}: ${value.toFixed(2)}`);
        };
        for (const background of ['background', 'surface', 'surface-elevated']) {
          for (const text of [
            'text-primary',
            'text-secondary',
            'text-muted',
            'primary',
            'success',
            'warning',
            'error',
            'info',
          ])
            check(color(text), color(background), `${text}/${background}`);
        }
        for (const endpoint of color('gradient-primary').match(/#[a-fA-F0-9]{6}/g) ?? [])
          check(color('text-on-primary'), endpoint, 'primary button');
        for (const endpoint of color('gradient-accent').match(/#[a-fA-F0-9]{6}/g) ?? [])
          for (const text of ['text-primary', 'text-secondary'])
            check(color(text), endpoint, `${text}/accent panel`);
        check(color('text-on-gold'), color('gold'), 'gold button');
        for (const endpoint of color('gradient-gold').match(/#[a-fA-F0-9]{6}/g) ?? [])
          check(color('text-on-gold'), endpoint, 'gold gradient button');
        check(color('surface'), color('error'), 'danger button');
        return errors;
      });
      expect(violations, `${skin}/${theme}`).toEqual([]);
    }
});

test('refined buttons, native controls and seven portal examples work in every appearance', async ({
  page,
}) => {
  test.setTimeout(120000);
  await mkdir(screenshots, { recursive: true });
  await page.goto('/design-system');
  const buttons = page.getByTestId('button-showcase');
  for (const skin of choices)
    for (const theme of themes) {
      await appearance(page, skin, theme);
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        await buttons.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        await buttons.screenshot({ path: `${screenshots}/buttons-${skin}-${theme}-${width}.png` });
        const primary = buttons.getByRole('button', { name: 'Podstawowy', exact: true });
        await expect(primary).toHaveCSS('background-image', /linear-gradient/);
        const disabled = buttons.getByRole('button', { name: 'Niedostępny', exact: true });
        await expect(disabled).toBeDisabled();
        await disabled.hover();
        await expect(disabled).toHaveCSS('box-shadow', 'none');
        await expect(disabled).toHaveCSS('transform', 'none');
        await expect(buttons.getByRole('button', { name: /Ładowanie/ })).toBeDisabled();
        await primary.focus();
        await expect(primary).toHaveCSS('outline-style', 'solid');
        await page.keyboard.press('Enter');
        await expect(buttons.getByRole('status')).not.toHaveText('Kliknięcia demonstracyjne: 0');
        await primary.hover();
        const box = await primary.boundingBox();
        if (!box) throw new Error('Missing button box');
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await expect(primary).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 3)');
        await page.mouse.up();
        const range = page.getByRole('slider', { name: 'Wartość demonstracyjna' });
        await range.focus();
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowRight');
        await expect(range).toHaveValue('1');
        await expect(
          page.getByRole('progressbar', { name: 'Standardowy', exact: true }),
        ).toHaveAttribute('aria-valuenow', '1');
        const examples = page.locator('#examples');
        await expect(examples.locator('.base-card')).toHaveCount(7);
        await loadSectionImages(examples);
        await examples.screenshot({ path: `${screenshots}/cards-${skin}-${theme}-${width}.png` });
        expect(
          await examples.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(0);
      }
    }
  const demo = page.locator('.daily-example');
  const before = await page.evaluate(() => localStorage.getItem('dw-appearance-v1'));
  const writes: string[] = [];
  page.on('request', (req) => {
    if (!['GET', 'HEAD'].includes(req.method())) writes.push(req.url());
  });
  await demo.getByRole('button', { name: 'Odbierz — demonstracja' }).click();
  await expect(demo.getByRole('status')).toContainText('Żadne punkty nie zostały przyznane');
  await expect(demo.locator('.number-display')).toHaveText('+2 PS');
  expect(await page.evaluate(() => localStorage.getItem('dw-appearance-v1'))).toBe(before);
  expect(writes).toEqual([]);
});

test('four local comparisons share components and never mutate global preferences', async ({
  page,
}) => {
  await mkdir(screenshots, { recursive: true });
  await seed(page, 'gaming', 'dark');
  await page.goto('/design-system');
  const stored = await page.evaluate(() => localStorage.getItem('dw-appearance-v1'));
  const comparison = page.locator('#comparison');
  await expect(comparison.locator('.comparison-preview')).toHaveCount(4);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await loadSectionImages(comparison);
    for (const preview of await comparison.locator('.comparison-preview').all()) {
      for (const kind of ['challenge', 'streak', 'reward'])
        await expect(preview.locator(`[data-example="${kind}"]`)).toHaveCount(1);
      await preview.getByRole('button', { name: 'Główna akcja · demo' }).click();
      await expect(preview.getByRole('status')).toContainText('przycisku głównego');
      await preview.getByRole('button', { name: 'Odbierz · demo' }).click();
      await expect(preview.getByRole('status')).toContainText('Bez przyznawania PS');
      await expect(preview.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '64');
      expect(await preview.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
        0,
      );
    }
    await comparison.screenshot({ path: `${screenshots}/comparison-${width}.png` });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
  }
  await expect(page.locator('html')).toHaveAttribute('data-skin', 'gaming');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('dw-appearance-v1'))).toBe(stored);
  const palettes = await comparison
    .locator('.comparison-preview')
    .evaluateAll((previews) => previews.map((el) => getComputedStyle(el).backgroundColor));
  expect(new Set(palettes).size).toBe(4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const gold = comparison.locator('.base-button--gold').first();
  await gold.hover();
  expect(await gold.evaluate((el) => getComputedStyle(el, '::after').animationName)).toBe('none');
});
