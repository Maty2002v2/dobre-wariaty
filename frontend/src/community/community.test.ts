import { afterEach, describe, expect, it } from 'vitest';
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia';
import { h, defineComponent, nextTick } from 'vue';
import { addDays } from './calendar';
import { monthDays, ordinal, warsawDate, warsawMonth } from './calendar';
import {
  challengeStats,
  dayNumber,
  milestones,
  plannedTotal,
  statusLabels,
  target,
  trainingDay,
  type Challenge,
} from './challenge';
import {
  currentRanking,
  podium,
  privateByDefault,
  publicProfile,
  rank,
  rankingPage,
  trophiesFor,
  privacyLabels,
} from './ranking';
import {
  createArchives,
  createChallenge,
  createParticipants,
  DEMO_MONTH,
  DEMO_TODAY,
  publicationFixture,
  scenarioPublication,
} from './fixtures';
import {
  parseTag,
  quickComplete,
  resolveConflict,
  saveManual,
  syncPublication,
  type SyncState,
} from './sync';
import { useCommunityStore } from '../stores/community';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { mountComponent } from '../test-helpers';
import PublicProfileContent from '../components/community/PublicProfileContent.vue';
let pinia: Pinia | undefined;
afterEach(() => {
  if (pinia) disposePinia(pinia);
});
function setup() {
  pinia = createPinia();
  setActivePinia(pinia);
  return { store: useCommunityStore(), preview: useDemoPreviewStore() };
}
const syncState = (): SyncState => ({ challenge: createChallenge(), publications: [], audit: [] });
const scores = (values: number[]) =>
  values.map((score, i) => ({ id: String(i), name: `Osoba ${i}`, score }));
describe('competition rankings and immutable monthly archives', () => {
  it.each([
    [
      [150, 120, 120, 100],
      [1, 2, 2, 4],
    ],
    [
      [50, 50, 50, 50],
      [1, 1, 1, 1],
    ],
    [
      [0, 0],
      [null, null],
    ],
    [
      [50, 0],
      [1, null],
    ],
    [[], []],
  ])('ranks %j without arbitrary tie breakers', (input, output) => {
    expect(rank(scores(input as number[])).map((r) => r.position)).toEqual(output);
  });
  it('keeps every eligible podium participant and does not invent a missing third place', () => {
    const rows = rank(scores([100, 90, 90, 80]));
    expect(podium(rows).map((r) => r.position)).toEqual([1, 2, 2]);
    expect(podium(rank(scores(Array(12).fill(100))))).toHaveLength(12);
    expect(podium(rank(scores([0])))).toEqual([]);
  });
  it('searches names without changing ranks, bounds page numbers and uses 25 rows', () => {
    const rows = rank(scores(Array.from({ length: 76 }, (_, i) => 100 - i)));
    expect(rankingPage(rows, '', 1).rows).toHaveLength(25);
    expect(rankingPage(rows, '', 2).rows[0]?.position).toBe(26);
    expect(rankingPage(rows, '', 999).rows).toHaveLength(1);
    expect(rankingPage(rows, 'OSOBA 52', 99)).toMatchObject({
      page: 1,
      count: 1,
      rows: [{ position: 53 }],
    });
    expect(rankingPage(rows, 'missing', -2)).toMatchObject({ page: 1, pages: 1, count: 0 });
  });
  it('keeps total, current month, archive and spendable balance separate', () => {
    const { store, preview } = setup();
    preview.setMode('member');
    const before = JSON.stringify(store.archives);
    const own = store.profile('demo-user')!;
    expect(own.earnedTotal).toBe(1650);
    expect(own.monthly.score).toBe(20);
    expect(preview.user.points).toBe(1420);
    preview.claimReward();
    preview.claimReward();
    expect(store.profile('demo-user')).toMatchObject({ earnedTotal: 1652, monthly: { score: 22 } });
    expect(preview.user.points).toBe(1422);
    expect(JSON.stringify(store.archives)).toBe(before);
    expect(store.ranking('2026-11')?.find((p) => p.id === 'demo-user')?.score).toBe(120);
    expect(store.ranking('1999-01')).toBeUndefined();
    expect(currentRanking(store.people, '2027-01').every((p) => p.position === null)).toBe(true);
    expect(store.profile('demo-user')?.earnedTotal).toBe(1652);
  });
  it('derives stable, permanent trophies only from closed months including every tie', () => {
    const people = createParticipants(),
      archives = createArchives(people);
    for (const archive of archives)
      for (const person of people) {
        const winner = podium(rank(archive.scores)).find((p) => p.id === person.id);
        const trophy = trophiesFor(person.id, archives).find((t) => t.month === archive.month);
        if (winner)
          expect(trophy).toMatchObject({ score: winner.score, position: winner.position });
        else expect(trophy).toBeUndefined();
      }
    expect(trophiesFor('demo-user', archives)).toHaveLength(1);
    expect(
      trophiesFor('demo-ania', archives).every((t) => t.kind === 'gold' && t.month !== DEMO_MONTH),
    ).toBe(true);
    expect(new Set(trophiesFor('demo-ania', archives).map((t) => t.id)).size).toBe(3);
  });
});
describe('public projections and privacy', () => {
  it('defaults all optional fields to private and never copies private account data', () => {
    const people = createParticipants(),
      person = people.find((p) => p.id === 'demo-user')!;
    Object.assign(person, { balance: 1420, email: 'private@example.test', inventory: ['secret'] });
    const profile = publicProfile(person, people, DEMO_MONTH, createArchives(people));
    expect(person.privacy).toEqual(privateByDefault());
    expect(Object.keys(profile).sort()).toEqual(
      ['id', 'name', 'earnedTotal', 'overall', 'monthly'].sort(),
    );
    expect(JSON.stringify(profile)).not.toMatch(/balance|email|inventory|private@example/);
  });
  it.each(Object.keys(privacyLabels) as (keyof typeof privacyLabels)[])(
    'independently exposes only %s',
    (key) => {
      const people = createParticipants(),
        person = people.find((p) => p.id === 'demo-user')!;
      person.privacy[key] = true;
      const profile = publicProfile(person, people, DEMO_MONTH, createArchives(people));
      for (const other of Object.keys(privacyLabels))
        expect(Object.hasOwn(profile, other)).toBe(other === key);
    },
  );
  it('removes hidden sections from the DOM and keeps archive trophies intact', async () => {
    const { store } = setup();
    const { element } = mountComponent(
      defineComponent(
        () => () => h(PublicProfileContent, { profile: store.profile('demo-user')! }),
      ),
      [pinia!],
    );
    expect(element.textContent).not.toContain('Pamiątkowe trofea');
    expect(element.querySelectorAll('section')).toHaveLength(1);
    store.privacy('trophies', true);
    await nextTick();
    expect(element.textContent).toContain('Pamiątkowe trofea');
    expect(element.textContent).toContain('listopad');
    store.privacy('trophies', false);
    await nextTick();
    expect(element.textContent).not.toContain('listopad');
    expect(trophiesFor('demo-user', store.archives)).toHaveLength(1);
  });
});
describe('Warsaw civil dates', () => {
  it.each([
    ['2026-03-31T21:59:59Z', '2026-03-31'],
    ['2026-03-31T22:00:00Z', '2026-04-01'],
    ['2026-10-31T22:59:59Z', '2026-10-31'],
    ['2026-10-31T23:00:00Z', '2026-11-01'],
    ['2026-03-29T00:59:00Z', '2026-03-29'],
    ['2026-03-29T01:01:00Z', '2026-03-29'],
    ['2026-10-25T00:30:00Z', '2026-10-25'],
    ['2026-10-25T01:30:00Z', '2026-10-25'],
  ])('maps %s to %s', (instant, expected) => {
    expect(warsawDate(new Date(instant))).toBe(expected);
    expect(warsawMonth(new Date(instant))).toBe(expected.slice(0, 7));
  });
  it('counts calendar days across DST, leap days and year boundaries', () => {
    expect(dayNumber('2026-03-28', '2026-03-30')).toBe(3);
    expect(dayNumber('2026-10-24', '2026-10-26')).toBe(3);
    expect(dayNumber('2024-02-28', '2024-03-01')).toBe(3);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(monthDays('2024-02')).toHaveLength(29);
    expect(monthDays('2026-02')).toHaveLength(28);
    expect(monthDays('2026-04')).toHaveLength(30);
    expect(() => ordinal('2026-02-30')).toThrow();
  });
});
describe('challenge progression, recorded results and forecasts', () => {
  it.each([
    [1, 1],
    [14, 1],
    [15, 2],
    [28, 2],
    [29, 3],
    [85, 7],
    [127, 10],
    [365, 27],
    [730, 53],
  ])('day %s has goal %s', (day, goal) => expect(target(day)).toBe(goal));
  it('computes forecasts without changing real history', () => {
    const challenge = createChallenge(),
      before = JSON.stringify(challenge);
    expect(plannedTotal(365)).toBe(4941);
    expect(plannedTotal(365) * 2).toBe(9882);
    for (let n = 0; n < 100; n++)
      expect(plannedTotal(n)).toBe(
        Array.from({ length: n }, (_, i) => target(i + 1)).reduce((a, b) => a + b, 0),
      );
    expect(plannedTotal(1000000)).toBeGreaterThan(1e9);
    expect(() => plannedTotal(Infinity)).toThrow();
    expect(() => plannedTotal(-1)).toThrow();
    expect(JSON.stringify(challenge)).toBe(before);
  });
  it('stops at the earliest failed day and keeps later source records', () => {
    const challenge: Challenge = { start: '2026-12-01', today: '2026-12-05', records: {} };
    challenge.records[1] = { day: 1, pushups: 3, pullups: 3, source: 'fixture', updatedAt: '' };
    challenge.records[2] = { day: 2, pushups: 1, pullups: 0, source: 'fixture', updatedAt: '' };
    challenge.records[3] = { day: 3, pushups: 0, pullups: 0, source: 'fixture', updatedAt: '' };
    const states = [
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ].map((d) => trainingDay(challenge, d).status);
    expect(states).toEqual([
      'before',
      'completed',
      'partial',
      'outside',
      'outside',
      'outside',
      'outside',
    ]);
    expect(Object.keys(statusLabels)).toHaveLength(8);
    expect(trainingDay(challenge, '2026-12-04').record).toBeUndefined();
    expect(trainingDay(challenge, '2026-12-01').record?.pushups).toBe(3);
    expect(challengeStats(challenge)).toMatchObject({
      pushups: 4,
      pullups: 3,
      completed: 1,
      partial: 1,
      missed: 0,
      unknown: 0,
      covered: 2,
      finished: 2,
      success: 50,
      currentStreak: 0,
      longestStreak: 1,
    });
  });
  it('preserves individually unknown exercise counts and excludes incomplete confirmations from coverage', () => {
    const c: Challenge = {
      start: '2026-12-01',
      today: '2026-12-03',
      records: {
        1: { day: 1, pushups: 7, source: 'fixture', updatedAt: '' },
      },
    };
    expect(trainingDay(c, '2026-12-01')).toMatchObject({
      status: 'unknown',
      record: { pushups: 7 },
    });
    expect(trainingDay(c, '2026-12-01').record?.pullups).toBeUndefined();
    expect(challengeStats(c)).toMatchObject({
      pushups: 7,
      pullups: 0,
      covered: 0,
      unknown: 2,
      success: null,
    });
  });
  it('today without a completed result preserves yesterday’s confirmed streak, missing days break it', () => {
    const challenge: Challenge = { start: '2026-12-01', today: '2026-12-04', records: {} };
    for (const day of [1, 2, 3])
      challenge.records[day] = { day, pushups: 1, pullups: 1, source: 'fixture', updatedAt: '' };
    expect(challengeStats(challenge).currentStreak).toBe(3);
    challenge.records[4] = { day: 4, pushups: 1, pullups: 0, source: 'fixture', updatedAt: '' };
    expect(challengeStats(challenge).currentStreak).toBe(3);
    delete challenge.records[2];
    expect(challengeStats(challenge).currentStreak).toBe(1);
    challenge.today = '2026-12-05';
    expect(challengeStats(challenge).currentStreak).toBe(0);
    challenge.today = '2026-11-30';
    expect(challengeStats(challenge)).toMatchObject({ days: 0, total: 0, success: null });
  });
  it('separates elapsed milestones from actual cumulative exercise milestones', () => {
    const c = createChallenge();
    c.records = {};
    expect(milestones(c).find((m) => m.id === 'days-100')?.date).toBeUndefined();
    expect(milestones(c).find((m) => m.id === 'pushups-1000')?.date).toBeUndefined();
    c.records[80] = { day: 80, pushups: 1000, pullups: 5, source: 'manual', updatedAt: '' };
    expect(milestones(c).find((m) => m.id === 'pushups-1000')).toMatchObject({ state: 'pending' });
    expect(milestones(c).find((m) => m.id === 'pushups-1000')?.date).toBeUndefined();
    expect(milestones(c).find((m) => m.id === 'pullups-1000')?.date).toBeUndefined();
  });
});
describe('publication parser', () => {
  it.each([
    ['#TJM_D85', 7, 7],
    ['Tekst #TJM_D85_P7_U4 dalej', 7, 4],
    ['#TJM_D85_P0_U0', 0, 0],
    ['#TJM_D85_P10_U10', 10, 10],
    ['(#TJM_D85).', 7, 7],
    ['#TJM_D85 #TJM_D85', 7, 7],
  ])('parses %s as a total result', (text, pushups, pullups) =>
    expect(parseTag(text, 127)).toEqual({ status: 'valid', day: 85, result: { pushups, pullups } }),
  );
  it.each([
    '#TJM_D0',
    '#TJM_D-1',
    '#TJM_D128',
    '#TJM_D85_P-1_U4',
    '#TJM_D85_P1.5_U4',
    '#TJM_D85_P1',
    '#TJM_D85suffix',
    'abc#TJM_D85',
    '#TJM_D85/extra',
    '#TJM_D85_P9007199254740993_U1',
    '#TJM_D85_PNaN_U1',
    '#TJM_D85_P1_U2suffix',
  ])('rejects invalid full token %s', (text) => expect(parseTag(text, 127).status).toBe('invalid'));
  it('rejects conflicting and partially malformed descriptions', () => {
    expect(parseTag('#TJM_D85 #TJM_D85_P10_U10', 127).status).toBe('conflict');
    expect(parseTag('#TJM_D85 #TJM_D86', 127).status).toBe('conflict');
    expect(parseTag('#TJM_D85 #TJM_D0', 127).status).toBe('invalid');
    expect(parseTag('#DobreWariaty', 127).status).toBe('absent');
  });
});
describe('synchronization, corrections and audit', () => {
  it('imports one total, links two platforms, and treats identical imports idempotently', () => {
    const s = syncState();
    const before = challengeStats(s.challenge).total;
    syncPublication(s, publicationFixture());
    expect(challengeStats(s.challenge).total).toBe(before + 14);
    const count = s.audit.length;
    syncPublication(s, publicationFixture());
    expect(s.audit).toHaveLength(count);
    syncPublication(s, scenarioPublication('second'));
    expect(challengeStats(s.challenge).total).toBe(before + 14);
    expect(s.publications).toHaveLength(2);
    expect(s.audit.filter((e) => e.kind === 'automatic')).toHaveLength(1);
    expect(s.audit.filter((e) => e.kind === 'linked')).toHaveLength(2);
  });
  it('does not trust display names or change data on invalid, unavailable, error or untrusted imports', () => {
    const s = syncState(),
      before = JSON.stringify(s.challenge);
    for (const scenario of ['invalid', 'untrusted', 'error', 'absent'] as const)
      syncPublication(s, scenarioPublication(scenario));
    expect(JSON.stringify(s.challenge)).toBe(before);
    expect(s.audit).toHaveLength(0);
    syncPublication(s, publicationFixture());
    syncPublication(s, scenarioPublication('deleted'));
    expect(s.challenge.records[85]?.pushups).toBe(7);
    expect(s.publications.find((p) => p.id === 'youtube-85')?.status).toBe('unavailable');
  });
  it('protects conflicting and manually corrected results; resolution is explicit and audited', () => {
    const s = syncState();
    syncPublication(s, publicationFixture());
    syncPublication(s, scenarioPublication('conflict'));
    expect(s.challenge.records[85]?.pushups).toBe(7);
    expect(s.publications[1]?.status).toBe('conflict');
    expect(resolveConflict(s, 'YouTube:conflict-85', 'candidate')).toBe(true);
    expect(s.challenge.records[85]).toMatchObject({ pushups: 10, source: 'manual' });
    const count = s.audit.length;
    syncPublication(s, scenarioPublication('conflict'));
    expect(s.audit).toHaveLength(count);
    syncPublication(s, scenarioPublication('second'));
    expect(s.publications.at(-1)?.status).toBe('conflict');
    expect(s.challenge.records[85]?.pushups).toBe(10);
    resolveConflict(s, 'TikTok:tiktok-85', 'keep');
    expect(s.challenge.records[85]?.pushups).toBe(10);
    expect(s.audit.at(-1)?.kind).toBe('resolved');
  });
  it('routes changed descriptions for review, preserves former day and imports late historical results', () => {
    const s = syncState();
    syncPublication(s, publicationFixture());
    syncPublication(s, scenarioPublication('edited'));
    expect(s.publications[0]?.status).toBe('conflict');
    expect(s.challenge.records[85]?.pushups).toBe(7);
    resolveConflict(s, 'YouTube:youtube-85', 'candidate');
    expect(s.challenge.records[85]?.pushups).toBe(8);
    syncPublication(s, scenarioPublication('historical'));
    expect(s.challenge.records[119]?.pushups).toBe(9);
  });
  it('validates manual entries and never lowers above-target results with quick complete', () => {
    const s = syncState();
    expect(saveManual(s, 128, { pushups: 10, pullups: 10 })).toBe(false);
    expect(saveManual(s, 0, { pushups: 1, pullups: 1 })).toBe(false);
    expect(saveManual(s, 85, { pushups: -1, pullups: 1 })).toBe(false);
    expect(saveManual(s, 85, { pushups: 1.5, pullups: 1 })).toBe(false);
    saveManual(s, 85, { pushups: 12, pullups: 3 }, 'Public note', 'Private reason', 'manual', true);
    expect(quickComplete(s, 85)).toBe(false);
    quickComplete(s, 85, true, 'Corrected wrong pullup count');
    expect(s.challenge.records[85]).toMatchObject({ pushups: 12, pullups: 7, note: 'Public note' });
    expect(s.audit[0]).toMatchObject({
      kind: 'created',
      previous: null,
      author: 'Administrator demonstracyjny',
      reason: 'Private reason',
    });
    expect(s.audit[1]?.previous).toMatchObject({ pushups: 12, pullups: 3 });
  });
  it('requires the separate DEV administrator and updates the shared homepage projection', () => {
    const { store, preview } = setup();
    preview.setMode('member');
    expect(store.complete(127)).toBe(false);
    store.setAdmin(true);
    expect(store.complete(127)).toBe(true);
    expect(preview.publicHome.challenge).toMatchObject({
      status: 'ready',
      data: {
        day: 127,
        pushupGoal: 10,
        pullupGoal: 10,
        pushupsDone: 10,
        pullupsDone: 10,
        status: 'pending',
      },
    });
    store.save(127, { pushups: 15, pullups: 12 }, '', 'correction');
    expect(preview.publicHome.challenge).toMatchObject({
      data: { pushupsDone: 15, pullupsDone: 12 },
    });
    expect(store.state.challenge.today).toBe(DEMO_TODAY);
    store.setAdmin(false);
    expect(store.complete(127)).toBe(false);
  });
});
