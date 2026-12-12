import { Buffer } from 'node:buffer';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { log } from 'node:console';
const dir = 'docs/assets/screenshots/etap-01d1';
const appearances = ['adventure-light', 'adventure-dark', 'gaming-light', 'gaming-dark'];
const groups = [
  [
    'comparison-ranking',
    'Ranking — cztery warianty',
    appearances.map((v) => [`ranking-desktop-${v}`, v]),
  ],
  [
    'comparison-ranking-states',
    'Ranking — wyszukiwanie, archiwum, remisy',
    [
      ['ranking-monthly', 'Bieżący miesiąc'],
      ['ranking-archive', 'Archiwum'],
      ['ranking-ties', 'Remisy'],
      ['ranking-search', 'Wyszukiwanie'],
      ['ranking-no-results', 'Brak wyników'],
      ['ranking-own', 'Własna pozycja'],
    ],
  ],
  [
    'comparison-profile-privacy',
    'Publiczny profil i prywatność',
    [
      ['profile-visible', 'Widoczne pola'],
      ['profile-hidden', 'Ukryte pola'],
      ['privacy-settings', 'Niezależne ustawienia'],
    ],
  ],
  [
    'comparison-challenge',
    'Wyzwanie TJM — cztery warianty',
    appearances.map((v) => [`challenge-desktop-${v}`, v]),
  ],
  [
    'comparison-challenge-tools',
    'Wyzwanie — kalendarz, historia i symulator',
    [
      ['challenge-calendar', 'Kalendarz'],
      ['challenge-day', 'Szczegóły dnia'],
      ['challenge-history', 'Historia'],
      ['challenge-simulator', 'Symulator'],
    ],
  ],
  [
    'comparison-admin-sync',
    'Warsztat administratora i synchronizacja',
    [
      ['admin-initial', 'Warsztat'],
      ['admin-correction', 'Korekta'],
      ['admin-conflict', 'Konflikt'],
      ['admin-resolved', 'Rozstrzygnięcie'],
    ],
  ],
  [
    'comparison-mobile',
    'Mobilne widoki w czterech wariantach',
    appearances.flatMap((v) => [
      [`ranking-mobile-${v}`, `Ranking · ${v}`],
      [`challenge-mobile-${v}`, `Wyzwanie · ${v}`],
    ]),
  ],
  [
    'comparison-home',
    'Spójność ze stroną główną',
    [
      ['home-updated', 'Po korekcie treningu i odbiorze PS'],
      ['ranking-own', 'Ranking ogólny'],
      ['admin-correction', 'Źródło korekty'],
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
  '# Zrzuty etapu 01D.1\n\nPliki źródłowe to rzeczywiste zrzuty Chromium z tests/e2e/community.spec.ts. Plansze comparison-* zestawiają i skalują ich górne fragmenty (do 1000 px wysokości po skalowaniu). Pełne strony pozostają w plikach źródłowych. Daty i wyniki są demonstracyjne. Historyczne zrzuty innych etapów nie są nadpisywane.\n',
);
