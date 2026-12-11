import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia, disposePinia, type Pinia } from 'pinia';
import { bottomPages, menuPages, navigation, getPage } from './navigation';
import { navigationIcons } from './navigation-icons';
import { router } from '../router';
import { SIDEBAR_STORAGE_KEY, usePortalUiStore } from '../stores/portal-ui';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { demoUser, resolvePreviewMode } from '../demo/fixtures';
import { APPEARANCE_STORAGE_KEY } from '../theme/preferences';
let pinia: Pinia | undefined;
function setup(width = 1440) {
  vi.stubGlobal('innerWidth', width);
  pinia = createPinia();
  setActivePinia(pinia);
  return usePortalUiStore();
}
function resize(width: number) {
  vi.stubGlobal('innerWidth', width);
  window.dispatchEvent(new Event('resize'));
}
afterEach(() => {
  if (pinia) disposePinia(pinia);
  pinia = undefined;
});
describe('central navigation and routing', () => {
  it('resolves every unique declared page with the same stable name', () => {
    expect(new Set(navigation.map((page) => page.id)).size).toBe(navigation.length);
    expect(new Set(navigation.map((page) => page.path)).size).toBe(navigation.length);
    for (const page of navigation) {
      expect(router.resolve(page.path).name).toBe(page.id);
      expect(router.resolve({ name: page.id }).path).toBe(page.path);
      expect(navigationIcons[page.icon]).toBeDefined();
    }
    expect(router.resolve('/nieznana').name).toBe('not-found');
  });
  it('keeps the approved bottom order and personal shortcuts out of the side menu', () => {
    expect(bottomPages.map((page) => page.mobileLabel)).toEqual([
      'Start',
      'Ranking',
      'Targ',
      'Profil',
    ]);
    expect(
      menuPages(true)
        .filter((page) => page.group === 'personal')
        .map((page) => page.id),
    ).toEqual(['profile', 'achievements', 'inventory']);
    expect(getPage('points')?.parent).toBe('profile');
  });
  it('shows public navigation to guests and all menu groups in member preview', () => {
    expect(menuPages(false).every((page) => page.access === 'public')).toBe(true);
    expect(menuPages(false).map((page) => page.id)).toContain('settings');
    expect(menuPages(true)).toHaveLength(11);
    expect(menuPages(false)).toHaveLength(8);
  });
});
describe('sidebar preference independent of appearance', () => {
  it('defaults to expanded, persists an explicit choice and restores it', () => {
    const ui = setup();
    expect(ui.collapsed).toBe(false);
    ui.toggleSidebar();
    expect(ui.collapsed).toBe(true);
    expect(JSON.parse(localStorage.getItem(SIDEBAR_STORAGE_KEY) ?? '{}')).toEqual({
      version: 1,
      collapsed: true,
    });
    disposePinia(pinia!);
    const restored = setup();
    expect(restored.collapsed).toBe(true);
  });
  it('does not alter skin/theme preferences', () => {
    const appearance = JSON.stringify({ version: 1, skin: 'gaming', theme: 'solar' });
    localStorage.setItem(APPEARANCE_STORAGE_KEY, appearance);
    setup().toggleSidebar();
    expect(localStorage.getItem(APPEARANCE_STORAGE_KEY)).toBe(appearance);
  });
  it.each([
    '{broken',
    'null',
    'true',
    '[]',
    '{"version":2,"collapsed":true}',
    '{"version":1,"collapsed":"true"}',
    'x'.repeat(300),
  ])('safely rejects invalid preference %s', (raw) => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, raw);
    expect(setup().collapsed).toBe(false);
  });
  it('works when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const ui = setup();
    expect(() => ui.toggleSidebar()).not.toThrow();
    expect(ui.collapsed).toBe(true);
  });
  it('auto collapses without overwriting the explicit expanded preference', () => {
    const ui = setup();
    ui.toggleSidebar();
    ui.toggleSidebar();
    const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    resize(1024);
    expect(ui.automaticCompact).toBe(true);
    expect(ui.collapsed).toBe(true);
    ui.toggleSidebar();
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe(saved);
    resize(1440);
    expect(ui.collapsed).toBe(false);
  });
  it('keeps an explicit collapsed preference after mobile and tablet widths', () => {
    const ui = setup();
    ui.toggleSidebar();
    resize(390);
    expect(ui.mobile).toBe(true);
    resize(768);
    expect(ui.mobile).toBe(false);
    resize(1920);
    expect(ui.collapsed).toBe(true);
  });
  it('closes the shared mobile menu on entering desktop and releases its resize listener', () => {
    const ui = setup(390);
    ui.openPanel('menu');
    resize(768);
    expect(ui.panel).toBeNull();
    disposePinia(pinia!);
    pinia = undefined;
    resize(390);
    expect(ui.mobile).toBe(false);
  });
});
describe('preview is presentation, not authentication', () => {
  it.each([
    ['', 'guest'],
    ['?podglad=uzytkownik', 'member'],
    ['?podglad=admin', 'guest'],
  ])('resolves a developer-only query %s', (search, expected) => {
    expect(resolvePreviewMode(true, search)).toBe(expected);
  });
  it('never enables a member in a production build, even with a preview query', () => {
    expect(resolvePreviewMode(false, '?podglad=uzytkownik')).toBe('guest');
  });
  it('shares immutable fixtures without storing credentials or making requests', () => {
    setup();
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const preview = useDemoPreviewStore();
    expect(preview.member).toBe(false);
    preview.setMode('member');
    expect(preview.member).toBe(true);
    expect(preview.user).toEqual(demoUser);
    expect(Object.isFrozen(demoUser)).toBe(true);
    expect(preview.user.points).toBe(1420);
    expect(preview.user.streakDays).toBe(126);
    expect(localStorage.length).toBe(0);
    expect(fetch).not.toHaveBeenCalled();
    preview.setMode('guest');
    expect(preview.member).toBe(false);
  });
});
