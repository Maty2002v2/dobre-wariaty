import { Buffer } from 'node:buffer';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { log } from 'node:console';
const dir = 'docs/assets/screenshots/etap-01d1-1';
const appearances = ['adventure-light', 'adventure-dark', 'gaming-light', 'gaming-dark'];
const groups = [
  [
    'comparison-palette',
    'Adventure dark — zieleń → Górska noc',
    [
      ['before-home-1440', '01D.1 · przed'],
      ['after-home-1440', '01D.1.1 · po'],
    ],
  ],
  [
    'comparison-ranking',
    'Ranking — przed i po',
    [
      ['before-ranking-1440', 'Przed · desktop'],
      ['after-ranking-1440', 'Po · desktop'],
      ['before-ranking-390', 'Przed · telefon'],
      ['after-ranking-390', 'Po · telefon'],
    ],
  ],
  [
    'comparison-challenge',
    'Wyzwanie TJM — przed i po',
    [
      ['before-wyzwanie-1440', 'Przed · desktop'],
      ['after-wyzwanie-1440', 'Po · desktop'],
      ['before-wyzwanie-390', 'Przed · telefon'],
      ['after-wyzwanie-390', 'Po · telefon'],
    ],
  ],
  [
    'comparison-appearances',
    'Cztery warianty — wspólne komponenty',
    appearances.flatMap((v) => [
      [`ranking-desktop-${v}`, `Ranking · ${v}`],
      [`challenge-desktop-${v}`, `TJM · ${v}`],
    ]),
  ],
  [
    'comparison-mobile',
    'Telefon — kompaktowe widoki',
    appearances.flatMap((v) => [
      [`ranking-mobile-${v}`, `Ranking · ${v}`],
      [`challenge-mobile-${v}`, `TJM · ${v}`],
    ]),
  ],
  [
    'comparison-lifecycle',
    'Jedno wyzwanie — stany cyklu życia',
    [
      ['lifecycle-not-started', 'Przed startem'],
      ['lifecycle-active', 'W trakcie'],
      ['lifecycle-pending', 'Oczekuje'],
      ['lifecycle-ended', 'Zakończone'],
      ['lifecycle-ended-pending', 'Zakończone · niepełna historia'],
      ['admin-conflict-accepted', 'Przyjęcie konfliktu'],
    ],
  ],
];
await mkdir(dir, { recursive: true });
const width = 560,
  gap = 24,
  label = 58,
  height = 1000;
for (const [file, title, entries] of groups) {
  const columns = Math.min(4, entries.length),
    rows = Math.ceil(entries.length / columns);
  const boardWidth = columns * (width + gap) + gap;
  const boardHeight = 86 + rows * (height + label + gap);
  const layers = [];
  const text = (value, w, h, size) =>
    Buffer.from(
      `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f5efe3"/><text x="12" y="${Math.round(h * 0.65)}" font-family="sans-serif" font-size="${size}" fill="#34271f">${value.replaceAll('&', '&amp;')}</text></svg>`,
    );
  layers.push({ input: text(title, boardWidth, 70, 28), left: 0, top: 0 });
  for (const [i, [source, caption]] of entries.entries()) {
    const path = `${dir}/${source}.png`,
      meta = await sharp(path).metadata();
    const cropHeight = Math.min(meta.height, Math.round((height * meta.width) / width));
    const input = await sharp(path)
      .extract({ left: 0, top: 0, width: meta.width, height: cropHeight })
      .resize({ width })
      .png()
      .toBuffer();
    const left = gap + (i % columns) * (width + gap),
      top = 86 + Math.floor(i / columns) * (height + label + gap);
    layers.push({ input: text(caption, width, label, 20), left, top });
    layers.push({ input, left, top: top + label });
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
  `# Zrzuty etapu 01D.1.1

Rzeczywiste zrzuty Chromium. before-* wykonano przed modyfikacją istniejącego kodu; after-* po zmianach. Szerokości porównania: 390 i 1440 px, wysokość viewportu 1000 px, adventure dark, podgląd użytkownika, domyślne stany kontrolek i scenariusz standardowy. Obie wersje mają tę samą trasę/ustawienia, ale zgodnie z nowymi regułami zmieniła się fixture historycznych treningów (pełne dni z luką 85).

Dokładne pomiary scrollHeight dokumentu i wysokości main: before-measurements.json / after-measurements.json. Skrypt measure-refinement-pages.mjs wymaga działającego dev na 5173, chroni istniejącą bazę przed nadpisaniem. Porównujemy domyślne układy: stary symulator był rozwinięty, nowy jest zwinięty zgodnie ze zleceniem.

Pozostałe pliki pochodzą z tests/e2e/community.spec.ts i community-refinement.spec.ts. Ranking i TJM mają wszystkie cztery wyglądy desktop/mobile, dodatkowo profile, kalendarz, symulator, remisy, warsztat i pięć scenariuszy cyklu życia. Przed/po home pokazuje wyłącznie zmienioną paletę i wspólny stan wyzwania, bez przebudowy layoutu.

Plansze comparison-* skalują i zestawiają górne fragmenty autentycznych zrzutów (do 1000 px po skalowaniu). Pełne strony pozostają osobno. Plików historycznych etapów nie nadpisano. Generowanie plansz: node scripts/compose-refinement-screenshots.mjs.
`,
);
