import { log } from 'node:console';
import { Buffer } from 'node:buffer';
import { fileURLToPath, URL } from 'node:url';
import sharp from 'sharp';

// Assemble only real screenshots produced by tests/e2e/portal.spec.ts.
const directory = new URL('../docs/assets/screenshots/etap-01b/', import.meta.url);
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
  variants.map(([key, title]) => [`desktop-${key}-expanded.png`, title]),
  2,
  720,
  500,
);
await compose(
  'comparison-mobile.png',
  variants.map(([key, title]) => [`mobile-${key}.png`, title]),
  4,
  390,
  844,
);
await compose(
  'comparison-sidebar.png',
  [
    ['desktop-adventure-light-expanded.png', 'Menu rozwinięte · 240 px'],
    ['desktop-adventure-light-collapsed.png', 'Menu zwinięte · 72 px'],
  ],
  2,
  720,
  500,
);
await compose(
  'comparison-guest-member.png',
  [
    ['guest-desktop.png', 'Gość · publiczny portal'],
    ['desktop-adventure-light-expanded.png', 'Użytkownik · podgląd deweloperski'],
  ],
  2,
  720,
  500,
);
