import { defineComponent, h, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { mountComponent } from '../test-helpers';
import BaseButton from './BaseButton.vue';
import BaseProgressBar from './BaseProgressBar.vue';
import PointsAmount from './portal/PointsAmount.vue';
import CurrencyIcon from './portal/CurrencyIcon.vue';
import PairedArtwork from './environment/PairedArtwork.vue';
import { getAsset } from '../config/assets';
import manifest from '../config/asset-manifest.json';

it('loading buttons expose busy state and prevent actions', () => {
  const click = vi.fn();
  const { element } = mountComponent(
    defineComponent(() => () => h(BaseButton, { loading: true, onClick: click }, () => 'Zapisz')),
  );
  const button = element.querySelector('button');
  expect(button?.disabled).toBe(true);
  expect(button?.getAttribute('aria-busy')).toBe('true');
  button?.click();
  expect(click).not.toHaveBeenCalled();
});

it.each([
  [-5, 0],
  [42, 42],
  [150, 100],
  [NaN, 0],
])('progress clamps %s to accessible %s', (value, expected) => {
  const { element } = mountComponent(
    defineComponent(() => () => h(BaseProgressBar, { value, label: 'Cel społeczności' })),
  );
  const bar = element.querySelector('[role="progressbar"]');
  expect(bar?.getAttribute('aria-valuenow')).toBe(String(expected));
  expect(bar?.getAttribute('aria-label')).toBe('Cel społeczności');
});

it.each([
  [1420, false, '1 420 PS'],
  [2, true, '+2 PS'],
  [-12, true, '-12 PS'],
])('formats presentation-only PS value %s', (amount, change, expected) => {
  const { element } = mountComponent(
    defineComponent(
      () => () => h(PointsAmount, { amount: Number(amount), change: Boolean(change) }),
    ),
  );
  expect(element.textContent?.replace(/\s+/g, ' ').trim()).toBe(expected);
  expect(element.querySelector('img')?.alt).toBe('');
});

it('keeps front and reverse sources distinct and correctly labelled', () => {
  const { element } = mountComponent(
    defineComponent(() => () => h(CurrencyIcon, { face: 'back' })),
  );
  expect(element.querySelector('img')?.src).toContain('ps-capuchin-gold-reverse');
  expect(element.querySelector('img')?.alt).toContain('TJM');
});

it('catalogue covers all 37 originals with responsive WebP dimensions', () => {
  const entries = Object.entries(manifest);
  expect(entries).toHaveLength(37);
  for (const [id, entry] of entries) {
    const asset = getAsset(id as keyof typeof manifest);
    expect(asset.src).toContain('.webp');
    expect(asset.srcset).toContain('w');
    expect(asset.alt.trim()).not.toBe('');
    for (const variant of entry.variants) {
      expect(variant.width).toBeLessThanOrEqual(entry.width);
      expect(
        Math.abs(variant.height - (variant.width * entry.height) / entry.width),
      ).toBeLessThanOrEqual(1);
    }
  }
});

describe('decoration replacement', () => {
  it('starts directly in the requested night state without a day layer', () => {
    const { element } = mountComponent(
      defineComponent(
        () => () =>
          h(PairedArtwork, {
            day: 'corner-bottom-left-day',
            night: 'corner-bottom-left-night',
            theme: 'dark',
          }),
      ),
    );
    expect(element.querySelectorAll('img')).toHaveLength(1);
    expect(element.querySelector('.is-visible')?.getAttribute('data-artwork')).toBe('dark');
  });

  it('retains the previous decoded image while a replacement is pending or fails', async () => {
    const { ref } = await import('vue');
    const theme = ref<'light' | 'dark'>('light');
    let reject!: (reason: Error) => void;
    vi.stubGlobal(
      'Image',
      class {
        decode() {
          return new Promise<void>((_resolve, fail) => {
            reject = fail;
          });
        }
      },
    );
    const { element } = mountComponent(
      defineComponent(
        () => () =>
          h(PairedArtwork, {
            day: 'corner-bottom-left-day',
            night: 'corner-bottom-left-night',
            theme: theme.value,
          }),
      ),
    );
    theme.value = 'dark';
    await nextTick();
    expect(element.querySelector('.is-visible')?.getAttribute('data-artwork')).toBe('light');
    reject(new Error('offline'));
    await nextTick();
    await nextTick();
    expect(element.querySelectorAll('img')).toHaveLength(1);
    expect(element.querySelector('.is-visible')?.getAttribute('data-artwork')).toBe('light');
  });
});
