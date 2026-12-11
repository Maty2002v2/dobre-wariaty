import manifest from './asset-manifest.json';

const urls = import.meta.glob<string>('../assets/optimized/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
export type AssetId = keyof typeof manifest;
export interface GraphicAsset {
  id: AssetId;
  group: string;
  alt: string;
  width: number;
  height: number;
  anchor: string;
  src: string;
  srcset: string;
}
function url(file: string): string {
  const value = urls[`../assets/optimized/${file}`];
  if (!value) throw new Error(`Missing generated asset: ${file}. Run npm run assets:optimize.`);
  return value;
}
export function getAsset(id: AssetId): GraphicAsset {
  const entry = manifest[id];
  const first = entry.variants[0];
  if (!first) throw new Error(`Missing variants for asset: ${id}`);
  return {
    ...entry,
    id,
    src: url(first.file),
    srcset: entry.variants.map((variant) => `${url(variant.file)} ${variant.width}w`).join(', '),
  };
}
export const assetGroups = {
  brand: { logo: 'logo-dobre-wariaty' },
  currency: { front: 'ps-capuchin-gold', back: 'ps-capuchin-gold-reverse' },
  mascot: {
    welcome: 'capuchin-welcome',
    coin: 'capuchin-with-coin',
    heart: 'capuchin-with-heart',
    sad: 'capuchin-sad',
    shield: 'capuchin-with-shield',
    flame: 'capuchin-with-flame',
  },
  backgrounds: { light: 'landscape-day', dark: 'landscape-night' },
  gamingBackgrounds: { light: 'gaming-landscape-light', dark: 'gaming-landscape-dark' },
  items: { shield: 'streak-shield', potion: 'streak-restoration-potion', flame: 'streak-flame' },
  trophies: {
    bronze: 'trophy-bronze',
    silver: 'trophy-silver',
    gold: 'trophy-gold',
    diamond: 'trophy-diamond',
    champion: 'trophy-champion',
  },
  badges: {
    strength: 'badge-strength',
    endurance: 'badge-endurance',
    growth: 'badge-growth',
    discipline: 'badge-discipline',
    streak: 'badge-streak',
    challenge: 'badge-challenge',
    project: 'badge-project',
    health: 'badge-health',
    community: 'badge-community',
    publication: 'badge-publication',
    achievement: 'badge-achievement',
    'streak-30-days': 'badge-streak-30-days',
  },
  decorations: {
    left: { light: 'corner-bottom-left-day', dark: 'corner-bottom-left-night' },
    right: { light: 'corner-bottom-right-day', dark: 'corner-bottom-right-night' },
    foliage: { light: 'foliage-top-day', dark: 'foliage-top-night' },
  },
} as const;
export type MascotVariant = keyof typeof assetGroups.mascot;
export type ItemVariant = keyof typeof assetGroups.items;
export type TrophyVariant = keyof typeof assetGroups.trophies;
export type AchievementVariant = keyof typeof assetGroups.badges;
export type CoinFace = keyof typeof assetGroups.currency;
export const mascotVariants = Object.keys(assetGroups.mascot) as MascotVariant[];
export const trophyVariants = Object.keys(assetGroups.trophies) as TrophyVariant[];
export const achievementVariants = Object.keys(assetGroups.badges) as AchievementVariant[];
export function landscapePair(skin: 'adventure' | 'gaming') {
  return skin === 'gaming' ? assetGroups.gamingBackgrounds : assetGroups.backgrounds;
}
