export const SKINS = ['adventure', 'gaming'] as const;
export const THEME_PREFERENCES = ['solar', 'light', 'dark', 'system'] as const;
export type Skin = (typeof SKINS)[number];
export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export type ResolvedTheme = 'light' | 'dark';
export interface Appearance {
  version: 1;
  skin: Skin;
  theme: ThemePreference;
}
export const APPEARANCE_STORAGE_KEY = 'dw-appearance-v1';
export const LEGACY_THEME_STORAGE_KEY = 'dw-theme';
export const DEFAULT_APPEARANCE: Appearance = { version: 1, skin: 'adventure', theme: 'solar' };
export const skinLabels: Record<Skin, string> = { adventure: 'Przygodowa', gaming: 'Gamingowa' };
export const themeLabels: Record<ThemePreference, string> = {
  solar: 'Naturalny cykl dnia i nocy',
  light: 'Zawsze jasny',
  dark: 'Zawsze ciemny',
  system: 'Zgodny z urządzeniem',
};
export function isSkin(value: unknown): value is Skin {
  return value === 'adventure' || value === 'gaming';
}
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'solar' || value === 'light' || value === 'dark' || value === 'system';
}
export function saveAppearance(value: Appearance): void {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* Storage is optional. */
  }
}
export function readAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (raw && raw.length < 1024) {
      try {
        const value: unknown = JSON.parse(raw);
        if (
          typeof value === 'object' &&
          value !== null &&
          'version' in value &&
          value.version === 1
        ) {
          return {
            version: 1,
            skin: 'skin' in value && isSkin(value.skin) ? value.skin : 'adventure',
            theme: 'theme' in value && isThemePreference(value.theme) ? value.theme : 'solar',
          };
        }
      } catch {
        /* Invalid JSON falls back to the legacy preference. */
      }
    }
    const legacy = localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (legacy === 'light' || legacy === 'dark' || legacy === 'system') {
      const migrated: Appearance = { ...DEFAULT_APPEARANCE, theme: legacy };
      saveAppearance(migrated);
      return migrated;
    }
  } catch {
    /* Private browsing may disable storage access entirely. */
  }
  return { ...DEFAULT_APPEARANCE };
}
export function deviceTheme(): ResolvedTheme {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}
export function applyAppearance(skin: Skin, theme: ResolvedTheme) {
  document.documentElement.dataset.skin = skin;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}
