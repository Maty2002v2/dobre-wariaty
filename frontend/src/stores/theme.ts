import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';
import { defineStore } from 'pinia';
import {
  applyAppearance,
  deviceTheme,
  isSkin,
  isThemePreference,
  readAppearance,
  saveAppearance,
  type Skin,
  type ThemePreference,
} from '../theme/preferences';
import { safeSolarSnapshot } from '../theme/solar';
export {
  APPEARANCE_STORAGE_KEY,
  LEGACY_THEME_STORAGE_KEY,
  type ThemePreference,
  type Skin,
} from '../theme/preferences';

export const useThemeStore = defineStore('theme', () => {
  const stored = readAppearance();
  const skin = ref<Skin>(stored.skin);
  const preference = ref<ThemePreference>(stored.theme);
  const systemTheme = ref(deviceTheme());
  const now = ref(new Date());
  const solar = shallowRef(safeSolarSnapshot(now.value));
  const resolved = computed(() =>
    preference.value === 'solar'
      ? (solar.value?.theme ?? systemTheme.value)
      : preference.value === 'system'
        ? systemTheme.value
        : preference.value,
  );
  const solarFallback = computed(() => preference.value === 'solar' && solar.value === null);
  function refresh() {
    now.value = new Date();
    solar.value = safeSolarSnapshot(now.value);
    systemTheme.value = deviceTheme();
  }
  function persist() {
    saveAppearance({ version: 1, skin: skin.value, theme: preference.value });
  }
  function setPreference(value: ThemePreference) {
    if (!isThemePreference(value)) return;
    preference.value = value;
    refresh();
    persist();
  }
  function setSkin(value: Skin) {
    if (!isSkin(value)) return;
    skin.value = value;
    persist();
  }
  watch([skin, resolved], () => applyAppearance(skin.value, resolved.value), {
    immediate: true,
    flush: 'sync',
  });
  function onVisibility() {
    if (document.visibilityState === 'visible') refresh();
  }
  function onSystemChange(event: MediaQueryListEvent) {
    systemTheme.value = event.matches ? 'dark' : 'light';
  }
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onSystemChange);
  const timer = window.setInterval(refresh, 30000);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('focus', refresh);
  onScopeDispose(() => {
    window.clearInterval(timer);
    media.removeEventListener('change', onSystemChange);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('focus', refresh);
  });
  return { skin, preference, resolved, now, solar, solarFallback, setSkin, setPreference, refresh };
});
