import { afterEach, beforeEach, vi } from 'vitest';

let media = new EventTarget();
let dark = false;
export function changeSystemTheme(value: boolean) {
  dark = value;
  media.dispatchEvent(Object.assign(new Event('change'), { matches: value }));
}

beforeEach(() => {
  dark = false;
  media = new EventTarget();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.skin;
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return dark;
      },
      media: '(prefers-color-scheme: dark)',
      addEventListener: media.addEventListener.bind(media),
      removeEventListener: media.removeEventListener.bind(media),
    })),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
