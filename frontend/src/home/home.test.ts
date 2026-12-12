import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia';
import { defineComponent, h, nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { mountComponent } from '../test-helpers';
import { navigation } from '../config/navigation';
import { landscapePair } from '../config/assets';
import {
  createHomeData,
  createHomeScenario,
  homeScenarioLabels,
  homeSectionLabels,
} from '../demo/home';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { charityProgress, rankingPreview, safeVideoUrl } from './presentation';
import type { HomeSectionId, RankingData, SectionStatus } from './types';
import HomeView from '../views/HomeView.vue';
import CommunityRankingCard from '../components/home/CommunityRankingCard.vue';
import TjmChallengeCard from '../components/home/TjmChallengeCard.vue';
import CharityCard from '../components/home/CharityCard.vue';
import LatestVideoCard from '../components/home/LatestVideoCard.vue';
import LandscapeBanner from '../components/portal/LandscapeBanner.vue';
import PortalHeader from '../components/layout/PortalHeader.vue';
let pinia: Pinia;
function setup() {
  pinia = createPinia();
  setActivePinia(pinia);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: navigation.map((page) => ({
      path: page.path,
      name: page.id,
      component: { template: '<div />' },
    })),
  });
  return { preview: useDemoPreviewStore(), plugins: [pinia, router] };
}
afterEach(() => {
  if (pinia) disposePinia(pinia);
});
const clean = (text: string | null) => text?.replace(/\s+/g, ' ');

describe('supplied home data, not a production economy', () => {
  it('creates independent deterministic scenarios and unique event/item identities', () => {
    for (const id of Object.keys(homeScenarioLabels) as (keyof typeof homeScenarioLabels)[]) {
      expect(createHomeScenario(id)).toEqual(createHomeScenario(id));
    }
    const first = createHomeScenario('standard');
    first.user.points = 3;
    first.reward.week[0]!.status = 'missed';
    const second = createHomeScenario('standard');
    expect(second.user.points).toBe(1420);
    expect(second.reward.week[0]!.status).toBe('done');
    const data = createHomeData();
    for (const key of ['activity', 'news', 'market', 'ideas'] as const) {
      const section = data[key];
      if (section.status !== 'ready') throw new Error('Expected fixture');
      expect(new Set(section.data.map((entry) => entry.id)).size).toBe(section.data.length);
    }
    expect(
      data.activity.status === 'ready' &&
        data.activity.data.every((entry) => Number.isFinite(Date.parse(entry.date))),
    ).toBe(true);
  });
  it('claims once, synchronizes store consumers and resets without requests or persistence', async () => {
    const { preview, plugins } = setup();
    preview.setMode('member');
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const { element } = mountComponent(
      defineComponent(() => () => h('div', [h(PortalHeader), h(HomeView)])),
      plugins,
    );
    await nextTick();
    expect(element.querySelectorAll('[data-home-section]')).toHaveLength(11);
    expect(element.querySelectorAll('h1')).toHaveLength(1);
    expect(element.textContent).toContain('Nagroda dostępna');
    preview.claimReward();
    preview.claimReward();
    await nextTick();
    expect(preview.user).toMatchObject({ points: 1422, streakDays: 127 });
    expect(
      clean(element.querySelector('[data-testid="portal-header"]')?.textContent ?? ''),
    ).toContain('1 422');
    expect(element.querySelector('[data-home-section="streak"]')?.textContent).toContain('127');
    expect(clean(element.querySelector('[data-user-id="demo-user"]')?.textContent ?? '')).toContain(
      '1 652',
    );
    expect(element.querySelector('[aria-live="polite"]')?.textContent).toContain('Odebrano +2 PS');
    expect(element.querySelector<HTMLButtonElement>('.reward-button')?.disabled).toBe(true);
    expect(preview.reward.week.find((day) => day.today)?.status).toBe('done');
    expect(localStorage.length).toBe(0);
    expect(fetch).not.toHaveBeenCalled();
    preview.resetScenario();
    await nextTick();
    expect(preview.user).toMatchObject({ points: 1420, streakDays: 126 });
    expect(element.querySelector<HTMLButtonElement>('.reward-button')?.disabled).toBe(false);
  });
  it('does not claim as guest, while loading, or after a failure; retry applies exactly one snapshot', () => {
    const { preview } = setup();
    preview.claimReward();
    expect(preview.user.points).toBe(1420);
    preview.setMode('member');
    preview.setScenario('reward-loading');
    preview.claimReward();
    expect(preview.user.streakDays).toBe(126);
    preview.setScenario('claim-error');
    preview.claimReward();
    expect(preview.reward.status).toBe('error');
    expect(preview.user.points).toBe(1420);
    expect(preview.user.streakDays).toBe(126);
    preview.claimReward();
    preview.claimReward();
    expect(preview.user.points).toBe(1422);
    expect(preview.reward.status).toBe('claimed');
    preview.setScenario('claimed');
    preview.claimReward();
    expect(preview.user.points).toBe(1422);
  });
  it.each([
    ['new', 0, 'before-joining'],
    ['broken', 0, 'missed'],
    ['protected', 126, 'protected'],
  ] as const)(
    'presents %s with explicit calendar state and supplied result',
    (scenario, days, dayState) => {
      const { preview } = setup();
      preview.setMode('member');
      preview.setScenario(scenario);
      expect(preview.user.streakDays).toBe(days);
      expect(preview.reward.week.some((day) => day.status === dayState)).toBe(true);
      const after = { ...preview.reward.after };
      preview.claimReward();
      expect(preview.user).toMatchObject(after);
    },
  );
  it('changes and retries each section without changing other sections or personal data', () => {
    const { preview } = setup();
    for (const key of Object.keys(homeSectionLabels) as HomeSectionId[]) {
      for (const status of ['empty', 'error', 'loading'] as SectionStatus[]) {
        const before = JSON.stringify(preview.home);
        preview.setSectionStatus(key, status);
        expect(preview.home[key].status).toBe(status);
        for (const other of Object.keys(homeSectionLabels) as HomeSectionId[])
          if (key !== other) expect(preview.home[other]).toEqual(JSON.parse(before)[other]);
        preview.retrySection(key);
        expect(preview.home[key].status).toBe('ready');
        expect(preview.user.points).toBe(1420);
      }
    }
  });
});

describe('ranking preview uses calculated earned scores', () => {
  it.each([0, 1, 2, 3])('renders %s real rows and never invents missing people', (count) => {
    const { plugins } = setup();
    const data = createHomeData().ranking;
    if (data.status !== 'ready') throw new Error('Expected ranking');
    data.data.entries = data.data.entries.slice(0, count);
    const { element } = mountComponent(
      defineComponent(() => () => h(CommunityRankingCard, { section: data })),
      plugins,
    );
    expect(element.querySelectorAll('li')).toHaveLength(count);
    if (!count) expect(element.textContent).toContain('Ranking zapełni się');
    expect(element.querySelector('.own-ranking')).toBeNull();
  });
  it('highlights a top member once, updates earned PS, and handles an unclassified user', () => {
    const { preview } = setup();
    preview.setMode('member');
    const getRanking = (): RankingData => {
      if (preview.publicHome.ranking.status !== 'ready') throw new Error('Expected ranking');
      return preview.publicHome.ranking.data;
    };
    expect(rankingPreview(getRanking(), preview.user).own?.position).toBe(39);
    preview.claimReward();
    expect(rankingPreview(getRanking(), preview.user).own?.points).toBe(1652);
    preview.rankingVariant('top');
    const result = rankingPreview(getRanking(), preview.user);
    expect(result.top.filter((entry) => entry.id === preview.user.id)).toHaveLength(1);
    expect(result.own).toBeUndefined();
    expect(result.top[1]?.position).toBe(2);
    preview.rankingVariant('unranked');
    expect(rankingPreview(getRanking(), preview.user).unranked).toBe(true);
    expect(rankingPreview(getRanking()).unranked).toBe(false);
  });
});

describe('creator training, helping and videos', () => {
  it('distinguishes planned, completed, unknown and not-started training', async () => {
    const { preview, plugins } = setup();
    const { element } = mountComponent(
      defineComponent(() => () => h(TjmChallengeCard, { section: preview.publicHome.challenge })),
      plugins,
    );
    expect(clean(element.textContent)).toContain('Brak danych / 10');
    expect(clean(element.textContent)).toContain('Brak danych / 10');
    preview.challengeVariant('partial');
    await nextTick();
    expect(clean(element.textContent)).toContain('7 / 10');
    preview.challengeVariant('complete');
    await nextTick();
    expect(clean(element.textContent)).toContain('10 / 10');
    preview.challengeVariant('unknown');
    await nextTick();
    expect(clean(element.textContent)).toContain('Brak danych / 10');
    expect(clean(element.textContent)).not.toContain('0 / 10');
    preview.challengeVariant('not-started');
    await nextTick();
    expect(element.querySelector('dl')).toBeNull();
    expect(element.textContent).toContain('jeszcze się nie rozpoczęło');
    expect(element.querySelectorAll('button')).toHaveLength(0);
  });
  it.each([
    {},
    { goal: 0, collected: 3 },
    { goal: -1, collected: 3 },
    { goal: NaN, collected: 3 },
    { goal: Infinity, collected: 3 },
    { goal: 4 },
  ])('does not replace unknown/invalid progress with zero: %j', (data) => {
    expect(charityProgress(data)).toBeUndefined();
  });
  it('reports the actual charitable percentage while clamping only the visual fill', async () => {
    const { preview, plugins } = setup();
    const { element } = mountComponent(
      defineComponent(() => () => h(CharityCard, { section: preview.home.charity })),
      plugins,
    );
    expect(element.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('62');
    preview.charityVariant('exceeded');
    await nextTick();
    expect(element.textContent).toContain('125%');
    expect(element.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')).toBe(
      '125% celu',
    );
    expect(element.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe(
      '100',
    );
    preview.charityVariant('no-goal');
    await nextTick();
    expect(element.querySelector('[role="progressbar"]')).toBeNull();
    expect(element.textContent).not.toContain('%');
    for (const status of ['completed', 'closed'] as const) {
      preview.charityVariant(status);
      await nextTick();
      expect(element.textContent).toContain('Inicjatywa zakończona');
    }
  });
  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    'https://youtube.com.evil.example/watch?v=test',
    'https://evil.example/?next=https://youtube.com/watch?v=test',
    'https://youtube.com@evil.example/watch?v=test',
    'https://user:pass@youtube.com/watch?v=test',
    'https://youtube.com:8443/watch?v=test',
    'https://youtube.com/redirect?q=test',
    '//youtube.com/watch?v=test',
    'not-a-url',
    'https://www.tiktok.com/@demo/video/123',
  ])('rejects unsafe or wrong-platform YouTube URL %s', (url) => {
    expect(safeVideoUrl(url, 'YouTube')).toBeUndefined();
  });
  it.each([
    ['https://www.youtube.com/watch?v=fixture_123', 'YouTube'],
    ['http://youtu.be/fixture-123', 'YouTube'],
    ['https://youtube.com/shorts/fixture123', 'YouTube'],
    ['https://www.tiktok.com/@fixture/video/123456', 'TikTok'],
  ] as const)('accepts a source video URL %s', (url, platform) => {
    expect(safeVideoUrl(url, platform)).toBe(url);
  });
  it('shows thumbnail fallback and creates a protected link only for an allowed URL', async () => {
    const { preview, plugins } = setup();
    const { element } = mountComponent(
      defineComponent(() => () => h(LatestVideoCard, { section: preview.home.video })),
      plugins,
    );
    expect(element.querySelector('a')).toBeNull();
    element.querySelector('.video-preview img')?.dispatchEvent(new Event('error'));
    await nextTick();
    expect(element.textContent).toContain('Miniatura niedostępna');
    preview.configureVideo('https://youtu.be/fixture_123', false, 'YouTube');
    await nextTick();
    expect(element.querySelector('a')?.getAttribute('target')).toBe('_blank');
    expect(element.querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(element.querySelector('.video-preview img')).toBeNull();
    expect(element.querySelectorAll('iframe, script')).toHaveLength(0);
  });
});

it.each([
  ['adventure', 'light', 'landscape-day'],
  ['adventure', 'dark', 'landscape-night'],
  ['gaming', 'light', 'gaming-landscape-light'],
  ['gaming', 'dark', 'gaming-landscape-dark'],
] as const)(
  'selects %s/%s landscape and retains readable content on image failure',
  async (skin, theme, expected) => {
    const { plugins } = setup();
    expect(landscapePair(skin)[theme]).toBe(expected);
    const { element } = mountComponent(
      defineComponent(
        () => () => h(LandscapeBanner, { skin, theme, compact: true }, () => h('h1', 'Powitanie')),
      ),
      plugins,
    );
    expect(element.querySelector('img')?.src).toContain(expected);
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    await nextTick();
    expect(element.querySelector('.landscape-banner--fallback')).not.toBeNull();
    expect(element.querySelector('h1')?.textContent).toBe('Powitanie');
  },
);

it('renders compact empty sections and partial data without fabricated numbers', async () => {
  const { preview, plugins } = setup();
  preview.setMode('member');
  preview.setScenario('empty');
  const { element } = mountComponent(HomeView, plugins);
  await nextTick();
  expect(element.querySelectorAll('.home-state')).toHaveLength(8);
  expect(element.querySelectorAll('[data-home-section]')).toHaveLength(11);
  preview.setScenario('partial');
  await nextTick();
  expect(element.querySelectorAll('.ranking-rows li')).toHaveLength(2);
  expect(element.querySelector('.unranked')?.textContent).toContain('nie została');
  expect(element.querySelector('[data-home-section="charity"] [role="progressbar"]')).toBeNull();
  expect(element.querySelector('[data-home-section="video"]')?.textContent).toContain(
    'Miniatura niedostępna',
  );
  expect(element.querySelector('[data-home-section="challenge"]')?.textContent).toContain(
    'Brak danych',
  );
});
