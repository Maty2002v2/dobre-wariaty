import { computed, onScopeDispose, ref } from 'vue';
import { defineStore } from 'pinia';

export type ThemePreference = 'light' | 'dark' | 'system';
export const THEME_STORAGE_KEY = 'dw-theme';

function isTheme(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

export const useThemeStore = defineStore('theme', () => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const preference = ref<ThemePreference>(readPreference());
  const systemDark = ref(media.matches);
  const resolved = computed(() =>
    preference.value === 'system' ? (systemDark.value ? 'dark' : 'light') : preference.value,
  );

  function apply() {
    document.documentElement.dataset.theme = resolved.value;
    document.documentElement.style.colorScheme = resolved.value;
  }

  function setPreference(value: ThemePreference) {
    preference.value = value;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // Theme selection remains usable when browser storage is unavailable.
    }
    apply();
  }

  function onSystemChange(event: MediaQueryListEvent) {
    systemDark.value = event.matches;
    apply();
  }

  media.addEventListener('change', onSystemChange);
  onScopeDispose(() => media.removeEventListener('change', onSystemChange));
  apply();
  return { preference, resolved, setPreference };
});
