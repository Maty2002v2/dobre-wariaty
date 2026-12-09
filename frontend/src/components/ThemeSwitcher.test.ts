import { nextTick } from 'vue';
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeSwitcher from './ThemeSwitcher.vue';
import { APPEARANCE_STORAGE_KEY, LEGACY_THEME_STORAGE_KEY, useThemeStore } from '../stores/theme';
import { changeSystemTheme } from '../test-setup';
import { mountComponent } from '../test-helpers';
import * as solar from '../theme/solar';

let pinia: Pinia;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-06-21T12:00:00Z'));
  pinia = createPinia();
  setActivePinia(pinia);
});
afterEach(() => disposePinia(pinia));
const stored = () => JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY) ?? '{}');

describe('appearance preference', () => {
  it('switches themes through an accessible select and saves independently of skin', async () => {
    const { element } = mountComponent(ThemeSwitcher, [pinia]);
    const selects = element.querySelectorAll('select');
    expect(element.querySelectorAll('label')[1]?.textContent).toContain('Motyw');
    const skin = selects[0];
    const theme = selects[1];
    if (!skin || !theme) throw new Error('Missing appearance selects');
    theme.value = 'dark';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(stored()).toEqual({ version: 1, skin: 'adventure', theme: 'dark' });
    skin.value = 'gaming';
    skin.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(document.documentElement.dataset.skin).toBe('gaming');
    expect(useThemeStore().preference).toBe('dark');
    theme.value = 'light';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(stored()).toEqual({ version: 1, skin: 'gaming', theme: 'light' });
  });

  it('defaults new visitors to adventure and solar', () => {
    const theme = useThemeStore();
    expect([theme.skin, theme.preference, theme.resolved]).toEqual(['adventure', 'solar', 'light']);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it.each(['light', 'dark', 'system'] as const)(
    'migrates the explicit stage 00 choice %s',
    (preference) => {
      localStorage.setItem(LEGACY_THEME_STORAGE_KEY, preference);
      expect(useThemeStore().preference).toBe(preference);
      expect(stored()).toEqual({ version: 1, skin: 'adventure', theme: preference });
      expect(localStorage.getItem(LEGACY_THEME_STORAGE_KEY)).toBe(preference);
    },
  );

  it('restores both saved choices when a new store starts', () => {
    localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify({ version: 1, skin: 'gaming', theme: 'dark' }),
    );
    const theme = useThemeStore();
    expect([theme.skin, theme.preference, theme.resolved]).toEqual(['gaming', 'dark', 'dark']);
  });

  it('follows OS changes only in system mode, leaving solar unaffected', () => {
    const theme = useThemeStore();
    changeSystemTheme(true);
    expect(theme.resolved).toBe('light');
    theme.setPreference('system');
    expect(theme.resolved).toBe('dark');
    changeSystemTheme(false);
    expect(theme.resolved).toBe('light');
    theme.setPreference('light');
    changeSystemTheme(true);
    expect(theme.resolved).toBe('light');
    theme.setPreference('system');
    expect(stored().theme).toBe('system');
  });

  it.each([
    'invalid',
    '{',
    '{"version":99,"skin":"gaming","theme":"dark"}',
    '{"version":1,"skin":"bad","theme":"bad"}',
  ])('ignores corrupt persisted values (%s)', (value) => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, value);
    localStorage.setItem(LEGACY_THEME_STORAGE_KEY, 'invalid');
    expect([useThemeStore().skin, useThemeStore().preference]).toEqual(['adventure', 'solar']);
  });

  it('remains usable when browser storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const theme = useThemeStore();
    expect(() => theme.setPreference('dark')).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('uses one central timer, crosses sunset and midnight, then cleans up', () => {
    const timer = vi.spyOn(window, 'setInterval');
    const clear = vi.spyOn(window, 'clearInterval');
    const theme = useThemeStore();
    expect(useThemeStore()).toBe(theme);
    expect(timer).toHaveBeenCalledTimes(1);
    const sunset = solar.solarEvents('2026-06-21').sunset;
    vi.setSystemTime(new Date(sunset.getTime() - 15000));
    theme.refresh();
    expect(theme.resolved).toBe('light');
    vi.advanceTimersByTime(30000);
    expect(theme.resolved).toBe('dark');
    vi.setSystemTime(new Date('2026-06-21T22:00:00Z'));
    vi.advanceTimersByTime(30000);
    expect(theme.solar?.date).toBe('2026-06-22');
    theme.setPreference('light');
    vi.advanceTimersByTime(30000);
    expect(theme.solar?.theme).toBe('dark');
    expect(theme.resolved).toBe('light');
    theme.$dispose();
    expect(clear).toHaveBeenCalledTimes(1);
    const last = theme.now.getTime();
    vi.advanceTimersByTime(60000);
    window.dispatchEvent(new Event('focus'));
    expect(theme.now.getTime()).toBe(last);
  });

  it('recomputes after clock jumps, tab wakeup and focus', () => {
    const theme = useThemeStore();
    vi.setSystemTime(new Date('2026-12-21T23:30:00Z'));
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
    expect([theme.solar?.date, theme.resolved]).toEqual(['2026-12-22', 'dark']);
    vi.setSystemTime(new Date('2026-06-21T12:00:00Z'));
    window.dispatchEvent(new Event('focus'));
    expect([theme.solar?.date, theme.resolved]).toEqual(['2026-06-21', 'light']);
  });

  it('falls back to the device on calculation failure and recovers on refresh', () => {
    const calculate = vi.spyOn(solar, 'safeSolarSnapshot').mockReturnValue(null);
    changeSystemTheme(true);
    const theme = useThemeStore();
    expect([theme.solarFallback, theme.resolved]).toEqual([true, 'dark']);
    calculate.mockRestore();
    theme.refresh();
    expect([theme.solarFallback, theme.resolved]).toEqual([false, 'light']);
  });
});
