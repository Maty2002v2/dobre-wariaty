import { log } from 'node:console';
import { Buffer } from 'node:buffer';
import { fileURLToPath, URL } from 'node:url';
import sharp from 'sharp';

// Assemble only real screenshots produced by tests/e2e/home.spec.ts.
const directory = new URL('../docs/assets/screenshots/etap-01c/', import.meta.url);
const variants = [
  ['adventure-light', 'Przygodowa · jasna'],
  ['adventure-dark', 'Przygodowa · ciemna'],
  ['gaming-light', 'Gamingowa · jasna'],
  ['gaming-dark', 'Gamingowa · ciemna'],
];
async function compose(output, entries, columns, width, height) {
  const gap = 16;
  const caption = 44;
  const layers = [];
  for (const [index, [filename, title]] of entries.entries()) {
    const left = gap + (index % columns) * (width + gap);
    const top = gap + Math.floor(index / columns) * (height + caption + gap);
    layers.push({
      input: Buffer.from(
        `<svg width="${width}" height="${caption}"><text x="12" y="29" fill="#f5efe3" font-family="sans-serif" font-size="20">${title}</text></svg>`,
      ),
      left,
      top,
    });
    layers.push({
      input: await sharp(fileURLToPath(new URL(filename, directory)))
        .resize(width, height, { fit: 'contain', background: '#191c19' })
        .png()
        .toBuffer(),
      left,
      top: top + caption,
    });
  }
  await sharp({
    create: {
      width: columns * (width + gap) + gap,
      height: Math.ceil(entries.length / columns) * (height + caption + gap) + gap,
      channels: 3,
      background: '#191c19',
    },
  })
    .composite(layers)
    .png()
    .toFile(fileURLToPath(new URL(output, directory)));
  log(output);
}
await compose(
  'comparison-desktop.png',
  variants.map(([key, title]) => [`desktop-${key}.png`, title]),
  2,
  720,
  1100,
);
await compose(
  'comparison-mobile.png',
  variants.map(([key, title]) => [`mobile-${key}-first.png`, title]),
  4,
  390,
  844,
);
await compose(
  'comparison-guest-member.png',
  [
    ['guest-desktop.png', 'Gość · dane publiczne demo'],
    ['desktop-adventure-light.png', 'Użytkownik · demonstracja'],
  ],
  2,
  720,
  1100,
);
await compose(
  'comparison-reward.png',
  [
    ['module-before.png', 'Przed odbiorem · 1420 PS / 126 dni'],
    ['module-after.png', 'Po odbiorze · 1422 PS / 127 dni'],
  ],
  2,
  720,
  300,
);
await compose(
  'comparison-daily-states.png',
  [
    ['module-before.png', 'Nagroda dostępna'],
    ['module-after.png', 'Nagroda odebrana'],
    ['module-new.png', 'Nowy użytkownik'],
    ['module-broken.png', 'Przerwana seria'],
    ['module-protected.png', 'Ochroniona seria'],
    ['module-claim-error.png', 'Błąd odbioru'],
  ],
  2,
  640,
  300,
);
await compose(
  'comparison-data-empty.png',
  [
    ['desktop-adventure-light.png', 'Dane demonstracyjne'],
    ['state-empty.png', 'Pusta społeczność'],
  ],
  2,
  720,
  1100,
);
