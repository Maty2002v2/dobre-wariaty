import { nextTick } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import { API_SERVICE, HEALTH_PATH } from '@dobre-wariaty/shared';
import { mountComponent } from '../test-helpers';
import HomeView from './FoundationView.vue';

const healthy = () => Response.json({ status: 'ok', service: API_SERVICE });
const statusText = (element: HTMLElement) => element.querySelector('[role="status"]')?.textContent;

describe('home page and API connection', () => {
  it('renders the approved demonstration and reports a valid API response', async () => {
    const request = vi.fn().mockResolvedValue(healthy());
    vi.stubGlobal('fetch', request);
    const { element } = mountComponent(HomeView, [
      createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: HomeView },
          { path: '/design-system', component: HomeView },
        ],
      }),
    ]);
    expect(element.querySelector('h1')?.textContent).toBe('Każdego dnia o krok dalej');
    expect(element.textContent).toContain('Dobre Wariaty — projekt jest w trakcie budowy.');
    await vi.waitFor(() => expect(statusText(element)).toContain('Backend działa poprawnie'));
    expect(request).toHaveBeenCalledWith(
      HEALTH_PATH,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('announces loading and prevents duplicate clicks while waiting', async () => {
    let complete!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            complete = resolve;
          }),
      ),
    );
    const { element } = mountComponent(HomeView, [
      createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: HomeView },
          { path: '/design-system', component: HomeView },
        ],
      }),
    ]);
    await nextTick();
    expect(statusText(element)).toContain('Sprawdzanie połączenia');
    expect(element.querySelector('button')?.disabled).toBe(true);
    complete(healthy());
    await vi.waitFor(() => expect(element.querySelector('button')?.disabled).toBe(false));
  });

  it('shows a safe network error and allows a successful retry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValueOnce(new Error('private failure')).mockResolvedValueOnce(healthy()),
    );
    const { element } = mountComponent(HomeView, [
      createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: HomeView },
          { path: '/design-system', component: HomeView },
        ],
      }),
    ]);
    await vi.waitFor(() => expect(statusText(element)).toContain('Nie udało się połączyć'));
    expect(element.textContent).not.toContain('private failure');
    element.querySelector('button')?.click();
    await vi.waitFor(() => expect(statusText(element)).toContain('Backend działa poprawnie'));
  });

  it.each([
    [503, { detail: 'unavailable' }],
    [200, { status: 'ok', service: 'unexpected-service' }],
  ])('rejects an invalid API response (%s)', async (status, body) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body, { status })));
    const { element } = mountComponent(HomeView, [
      createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: HomeView },
          { path: '/design-system', component: HomeView },
        ],
      }),
    ]);
    await vi.waitFor(() => expect(statusText(element)).toContain('Nie udało się połączyć'));
  });

  it('cancels the request when the view is removed', () => {
    let signal: AbortSignal | null | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, options: RequestInit) => {
        signal = options.signal;
        return new Promise<Response>(() => {});
      }),
    );
    const { unmount } = mountComponent(HomeView, [
      createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/', component: HomeView },
          { path: '/design-system', component: HomeView },
        ],
      }),
    ]);
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
