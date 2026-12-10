import {
  House,
  Dumbbell,
  Store,
  HeartHandshake,
  Newspaper,
  Lightbulb,
  UserRound,
  Backpack,
  Bell,
  Settings2,
  LogIn,
  Palette,
} from '@lucide/vue';
import type { Component } from 'vue';
import type { AssetId } from './assets';
type IconSource = { type: 'svg'; component: Component } | { type: 'asset'; asset: AssetId };
export const navigationIcons = {
  home: { type: 'svg', component: House },
  ranking: { type: 'asset', asset: 'trophy-gold' },
  challenge: { type: 'svg', component: Dumbbell },
  market: { type: 'svg', component: Store },
  help: { type: 'svg', component: HeartHandshake },
  news: { type: 'svg', component: Newspaper },
  ideas: { type: 'svg', component: Lightbulb },
  profile: { type: 'svg', component: UserRound },
  achievements: { type: 'asset', asset: 'badge-achievement' },
  inventory: { type: 'svg', component: Backpack },
  points: { type: 'asset', asset: 'ps-capuchin-gold' },
  streak: { type: 'asset', asset: 'streak-flame' },
  notifications: { type: 'svg', component: Bell },
  settings: { type: 'svg', component: Settings2 },
  login: { type: 'svg', component: LogIn },
  palette: { type: 'svg', component: Palette },
} as const satisfies Record<string, IconSource>;
export type NavigationIconId = keyof typeof navigationIcons;
