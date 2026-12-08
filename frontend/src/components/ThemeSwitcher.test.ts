import { nextTick } from 'vue';
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeSwitcher from './ThemeSwitcher.vue';
import { THEME_STORAGE_KEY, useThemeStore } from '../stores/theme';
import { changeSystemTheme } from '../test-setup';
import { mountComponent } from '../test-helpers';

let pinia: Pinia;
beforeEach(() => {
  pinia = createPinia();
  setActivePinia(pinia);
});
afterEach(() => disposePinia(pinia));

describe('theme preference', () => {
  it('switches themes through an accessible select and saves the choice', async () => {
    const { element } = mountComponent(ThemeSwitcher, [pinia]);
    expect(element.querySelector('label')?.textContent).toContain('Motyw');
    const select = element.querySelector('select');
    if (!select) throw new Error('Missing theme select');
    select.value = 'dark';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    select.value = 'light';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('restores a saved preference when a new store starts', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const theme = useThemeStore();
    expect(theme.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('follows OS changes only in system mode', () => {
    const theme = useThemeStore();
    expect(theme.preference).toBe('system');
    changeSystemTheme(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    theme.setPreference('light');
    changeSystemTheme(true);
    expect(document.documentElement.dataset.theme).toBe('light');
    theme.setPreference('system');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('ignores a corrupt stored value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'invalid');
    expect(useThemeStore().preference).toBe('system');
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
});
