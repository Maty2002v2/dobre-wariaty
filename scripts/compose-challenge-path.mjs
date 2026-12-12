import { Buffer } from 'node:buffer';
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { log } from 'node:console';
const dir = 'docs/assets/screenshots/etap-01d1-2';
const appearances = ['adventure-light', 'adventure-dark', 'gaming-light', 'gaming-dark'];
const groups = [
  [
    'comparison-legend',
    'Legenda kalendarza — przed i po',
    [
      ['before-legend-390', 'Przed · telefon'],
      ['after-legend-390', 'Po · telefon'],
      ['before-legend-1440', 'Przed · desktop'],
      ['after-legend-1440', 'Po · desktop'],
    ],
    220,
  ],
  [
    'comparison-milestones',
    'Kamienie milowe — przed i po',
    [
      ['before-milestones-390', '9 progów · telefon'],
      ['after-milestones-390', '28 progów · telefon'],
      ['before-milestones-1440', '9 progów · desktop'],
      ['after-milestones-1440', '28 progów · desktop'],
    ],
    1400,
  ],
  [
    'comparison-appearances',
    'Cztery warianty — Wyzwanie TJM',
    appearances.map((v) => [`compact-${v}-desktop`, v]),
    1300,
  ],
  [
    'comparison-calendar',
    'Kalendarz — stany wyzwania',
    [
      ['calendar-not-started', 'Przed startem'],
      ['calendar-active', 'Niepotwierdzone dziś'],
      ['calendar-pending', 'Historyczna luka'],
      ['calendar-ended', 'Niepełny cel · koniec'],
      ['calendar-ended-zero', '0/0 · koniec'],
      ['calendar-corrected-ending', 'Korekta · stary koniec neutralny'],
    ],
    1000,
  ],
  [
    'comparison-high-thresholds',
    'Niezależne progi i ukończone ścieżki',
    [
      ['milestone-first-desktop', '1 000 pompek'],
      ['milestone-different-desktop', '5 000 / 1 000'],
      ['milestone-high-desktop', '5 000 potwierdzonych dni'],
      ['milestone-final-desktop', '10 020 dni · pełny katalog'],
    ],
    1200,
  ],
  [
    'comparison-full-path',
    'Pełna ścieżka — desktop i telefon',
    [
      ['full-path-desktop', 'Desktop'],
      ['full-path-mobile', 'Telefon'],
    ],
    3500,
  ],
];
const width = 480,
  gap = 20,
  labelHeight = 50;
const label = (value, w, h, size) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f5efe3"/><text x="12" y="${Math.round(h * 0.65)}" font-family="sans-serif" font-size="${size}" fill="#34271f">${value.replaceAll('&', '&amp;')}</text></svg>`,
  );
for (const [file, title, entries, height] of groups) {
  const columns = Math.min(4, entries.length),
    rows = Math.ceil(entries.length / columns);
  const boardWidth = columns * (width + gap) + gap;
  const boardHeight = 80 + rows * (height + labelHeight + gap);
  const layers = [{ input: label(title, boardWidth, 70, 26), left: 0, top: 0 }];
  for (const [index, [source, caption]] of entries.entries()) {
    const path = `${dir}/${source}.png`,
      meta = await sharp(path).metadata();
    const cropHeight = Math.min(meta.height, Math.floor((height * meta.width) / width));
    const input = await sharp(path)
      .extract({ left: 0, top: 0, width: meta.width, height: cropHeight })
      .resize({ width })
      .png()
      .toBuffer();
    const left = gap + (index % columns) * (width + gap),
      top = 80 + Math.floor(index / columns) * (height + labelHeight + gap);
    layers.push(
      { input: label(caption, width, labelHeight, 19), left, top },
      { input, left, top: top + labelHeight },
    );
  }
  await sharp({
    create: { width: boardWidth, height: boardHeight, channels: 3, background: '#e3d3b7' },
  })
    .composite(layers)
    .png()
    .toFile(`${dir}/${file}.png`);
  log(`Created ${file}.png`);
}
await writeFile(
  `${dir}/README.md`,
  `# Zrzuty etapu 01D.1.2

Rzeczywista aplikacja w Chromium. Przed/po: adventure dark, ten sam standardowy scenariusz, viewport 390/1440 × 1000 px. before-* wykonano przed zmianami; baza jest chroniona przed ponownym zapisem. after-* pokazuje finalną implementację. Pomiary w before-measurements.json i after-measurements.json.

Test challenge-path.spec.ts zapisuje cztery wyglądy desktop/mobile, kalendarze, pełną ścieżkę, korektę końca i izolowane scenariusze wysokich progów. Nie są to rzeczywiste wyniki TJM. Stare E2E zapisują bieżącą regresję do ignorowanego test-results/stage-01d1-1-regression. Historycznych materiałów nie nadpisano.

Plansze comparison-* zestawiają skalowane zrzuty; mogą przycinać dolne fragmenty. Pełne oryginalne zrzuty są dostępne osobno. Generowanie: node scripts/compose-challenge-path.mjs. Nowe zrzuty porównawcze: przy działającym dev node scripts/capture-challenge-path.mjs after. PLAYWRIGHT_BROWSERS_PATH zgodnie z README repozytorium.
`,
);
