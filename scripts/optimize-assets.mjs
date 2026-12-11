import { readdir, readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';
import sharp from 'sharp';
import { format } from 'prettier';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = `${root}frontend/src/assets`;
const output = `${source}/optimized`;
const groups = {
  brand: [320, 640],
  currency: [64, 128, 256, 512],
  mascot: [192, 384, 640],
  backgrounds: [768, 1280, 1672],
  items: [96, 192, 384],
  achievements: [96, 192, 384],
  decorations: [480, 960],
};
const labels = {
  'logo-dobre-wariaty': 'Logo Dobre Wariaty z kompasem',
  'ps-capuchin-gold': 'Złota moneta PS z kapucynką — awers',
  'ps-capuchin-gold-reverse': 'Złota moneta PS z literami TJM — rewers',
  'capuchin-welcome': 'Kapucynka wita społeczność',
  'capuchin-with-coin': 'Kapucynka z monetą',
  'capuchin-with-heart': 'Kapucynka z sercem',
  'capuchin-sad': 'Smutna kapucynka',
  'capuchin-with-shield': 'Kapucynka z tarczą',
  'capuchin-with-flame': 'Kapucynka z płomieniem',
  'landscape-day': 'Słoneczny krajobraz gór i lasu',
  'landscape-night': 'Nocny krajobraz gór i lasu',
  'gaming-landscape-light': 'Jasny krajobraz skórki gamingowej',
  'gaming-landscape-dark': 'Nocny krajobraz skórki gamingowej',
  'streak-shield': 'Tarcza ochrony serii',
  'streak-restoration-potion': 'Mikstura odnowienia serii',
  'streak-flame': 'Płomień serii',
  'trophy-bronze': 'Puchar brązowy',
  'trophy-silver': 'Puchar srebrny',
  'trophy-gold': 'Puchar złoty',
  'trophy-diamond': 'Puchar diamentowy',
  'trophy-champion': 'Puchar mistrzowski',
  'badge-strength': 'Siła',
  'badge-endurance': 'Wytrzymałość',
  'badge-growth': 'Rozwój',
  'badge-discipline': 'Dyscyplina',
  'badge-streak': 'Seria',
  'badge-challenge': 'Wyzwanie',
  'badge-project': 'Projekt',
  'badge-health': 'Zdrowie',
  'badge-community': 'Społeczność',
  'badge-publication': 'Publikacja',
  'badge-achievement': 'Osiągnięcie',
  'badge-streak-30-days': '30 dni serii',
  'corner-bottom-left-day': 'Lewy narożnik z kompasem',
  'corner-bottom-left-night': 'Lewy narożnik z latarenką',
  'corner-bottom-right-day': 'Prawy narożnik — skały i roślinność',
  'corner-bottom-right-night': 'Prawy narożnik w nocnym świetle',
  'foliage-top-day': 'Dzienna roślinność u góry',
  'foliage-top-night': 'Nocna roślinność u góry',
};
await mkdir(output, { recursive: true });
const manifest = {};
const audit = [];
for (const [group, defaultWidths] of Object.entries(groups)) {
  for (const file of (await readdir(`${source}/${group}`))
    .filter((name) => name.endsWith('.png'))
    .sort()) {
    const id = file.slice(0, -4);
    if (!labels[id]) throw new Error(`Unknown asset: ${file}`);
    const path = `${source}/${group}/${file}`;
    const bytes = await readFile(path);
    const metadata = await sharp(bytes).metadata();
    const { data, info } = await sharp(bytes)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let transparent = 0,
      partial = 0;
    let left = info.width,
      top = info.height,
      right = 0,
      bottom = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const alpha = data[(y * info.width + x) * 4 + 3];
        if (alpha === 0) transparent++;
        else if (alpha < 255) partial++;
        if (alpha > 8) {
          left = Math.min(left, x);
          top = Math.min(top, y);
          right = Math.max(right, x + 1);
          bottom = Math.max(bottom, y + 1);
        }
      }
    }
    const widths = id.startsWith('foliage-')
      ? [1024, 2149]
      : id.startsWith('gaming-landscape-')
        ? [768, 1280, metadata.width]
        : defaultWidths;
    const variants = [];
    for (const width of widths) {
      const target = `${id}-${width}.webp`;
      const result = await sharp(bytes)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: group === 'backgrounds' ? 82 : 88, alphaQuality: 100, effort: 5 })
        .toFile(`${output}/${target}`);
      variants.push({
        file: target,
        width: result.width,
        height: result.height,
        bytes: (await stat(`${output}/${target}`)).size,
      });
    }
    const anchor = id.startsWith('corner-bottom-left')
      ? 'left bottom'
      : id.startsWith('corner-bottom-right')
        ? 'right bottom'
        : id.startsWith('foliage')
          ? 'center top'
          : 'center';
    manifest[id] = {
      group: id.startsWith('badge') ? 'badges' : id.startsWith('trophy') ? 'trophies' : group,
      alt: labels[id],
      width: metadata.width,
      height: metadata.height,
      anchor,
      variants,
    };
    audit.push({
      id,
      source: `${group}/${file}`,
      format: metadata.format,
      width: metadata.width,
      height: metadata.height,
      sourceBytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      alpha: metadata.hasAlpha,
      transparentPixels: transparent,
      partialPixels: partial,
      visibleBoundsAlphaAbove8: [left, top, right, bottom],
      anchor,
      optimizedBytes: variants.reduce((sum, item) => sum + item.bytes, 0),
      variants,
    });
  }
}
if (audit.length !== 39) throw new Error(`Expected 39 original assets; found ${audit.length}`);
await writeFile(
  `${root}frontend/src/config/asset-manifest.json`,
  await format(JSON.stringify(manifest), { parser: 'json' }),
);
await writeFile(
  `${root}docs/assets/audit.json`,
  await format(JSON.stringify(audit), { parser: 'json' }),
);
const before = audit.reduce((sum, item) => sum + item.sourceBytes, 0);
const after = audit.reduce((sum, item) => sum + item.optimizedBytes, 0);
process.stdout.write(
  `Verified ${audit.length} original PNGs; ${audit.reduce((sum, item) => sum + item.variants.length, 0)} WebP variants. Source ${before} bytes; all WebP variants ${after} bytes. Originals untouched.\n`,
);
