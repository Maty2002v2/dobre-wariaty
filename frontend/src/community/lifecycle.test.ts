import { afterEach, describe, expect, it } from 'vitest';
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia';
import { addDays, warsawDate } from './calendar';
import {
  target,
  challengeStats,
  trainingDay,
  milestones,
  type Challenge,
  type Result,
} from './challenge';
import { challengeLifecycle, correctionImpact, nextIncrease } from './lifecycle';
import { createChallenge, DEMO_START, publicationFixture, scenarioPublication } from './fixtures';
import { syncPublication, saveManual, resolveConflict, syncLabels, type SyncState } from './sync';
import { useCommunityStore } from '../stores/community';
import { useDemoPreviewStore } from '../stores/demo-preview';
function history(lastDay = 127): Challenge {
  const c: Challenge = { start: DEMO_START, today: addDays(DEMO_START, lastDay - 1), records: {} };
  for (let day = 1; day < lastDay; day++)
    c.records[day] = {
      day,
      pushups: target(day),
      pullups: target(day),
      source: 'fixture',
      updatedAt: '',
    };
  return c;
}
function state(c = history()): SyncState {
  return { challenge: c, publications: [], audit: [] };
}
function set(c: Challenge, day: number, result: Partial<Result>) {
  c.records[day] = { day, ...result, source: 'fixture', updatedAt: '' };
}
let pinia: Pinia | undefined;
afterEach(() => {
  if (pinia) disposePinia(pinia);
});
describe('one irreversible journey, with explicit corrections of erroneous records', () => {
  it.each([
    [10, 10, false],
    [15, 12, false],
    [10, 9, true],
    [9, 10, true],
    [5, 5, true],
    [10, 0, true],
    [0, 0, true],
    [100, 9, true],
  ])('closed day 127: %s/%s ends=%s', (pushups, pullups, ended) => {
    const c = history(128);
    set(c, 127, { pushups, pullups });
    expect(challengeLifecycle(c).phase).toBe(ended ? 'ended' : 'active');
    expect(challengeLifecycle(c).endDay).toBe(ended ? 127 : undefined);
  });
  it.each([{ pushups: 5, pullups: 5 }, { pushups: 0, pullups: 0 }, { pushups: 10 }, {}])(
    'never ends on a partial current day %j',
    (result) => {
      const c = history();
      set(c, 127, result);
      expect(challengeLifecycle(c).phase).toBe('active');
      expect(trainingDay(c, c.today).status).toBe('progress');
    },
  );
  it('evaluates a day only across Warsaw midnight, independently of solar', () => {
    const c = history();
    set(c, 127, { pushups: 10, pullups: 9 });
    c.today = warsawDate(new Date('2026-12-10T22:59:59Z'));
    expect(challengeLifecycle(c).phase).toBe('active');
    c.today = warsawDate(new Date('2026-12-10T23:00:00Z'));
    expect(challengeLifecycle(c)).toMatchObject({
      phase: 'ended',
      endDay: 127,
      endDate: '2026-12-10',
    });
  });
  it.each([{}, { pushups: 10 }, { pullups: 12 }])(
    'waits for unknown closed-day data %j without freezing the schedule',
    (result) => {
      const c = history(128);
      set(c, 127, result);
      expect(challengeLifecycle(c)).toMatchObject({
        phase: 'pending',
        days: 128,
        goal: 10,
        pendingDays: [127],
      });
      expect(trainingDay(c, addDays(c.start, 126)).status).toBe('unknown');
      c.today = addDays(c.start, 140);
      expect(challengeLifecycle(c).goal).toBe(11);
    },
  );
  it.each([{ pushups: 9 }, { pullups: 0 }])(
    'a known insufficient exercise proves failure without inventing the missing count %j',
    (result) => {
      const c = history(128);
      set(c, 127, result);
      expect(challengeLifecycle(c)).toMatchObject({
        phase: 'ended',
        endDay: 127,
        completeHistory: false,
      });
      expect(c.records[127]).toMatchObject(result);
      expect(trainingDay(c, addDays(c.start, 126)).status).toBe('partial');
    },
  );
  it('late confirmation resolves waiting, not a pause or restart', () => {
    const c = history();
    delete c.records[85];
    const s = state(c);
    expect(challengeLifecycle(c).phase).toBe('pending');
    syncPublication(s, publicationFixture());
    expect(challengeLifecycle(c)).toMatchObject({ phase: 'active', days: 127, confirmedRun: 126 });
    expect(c.start).toBe(DEMO_START);
  });
  it('chooses earliest known failure, caps all projections, preserves excluded records and films', () => {
    const c = history(150);
    set(c, 100, { pushups: 8, pullups: 7 });
    set(c, 120, { pushups: 0, pullups: 0 });
    delete c.records[85];
    const saved = JSON.stringify(c.records);
    const life = challengeLifecycle(c);
    expect(life).toMatchObject({
      phase: 'ended',
      days: 100,
      goal: 8,
      endDay: 100,
      confirmedRun: 84,
      completeHistory: false,
    });
    expect(life.excludedDays).toHaveLength(49);
    const totals = challengeStats(c);
    c.today = addDays(c.start, 500);
    expect(challengeStats(c)).toEqual(totals);
    expect(trainingDay(c, addDays(c.start, 100))).toMatchObject({ status: 'outside', goal: 0 });
    expect(JSON.stringify(c.records)).toBe(saved);
    expect(milestones(c).find((m) => m.id === 'days-365')?.date).toBeUndefined();
  });
  it('requires reason and explicit confirmation for termination and correction, with immutable audit snapshots', () => {
    const s = state();
    const result = { pushups: 0, pullups: 0 };
    expect(saveManual(s, 85, result)).toBe(false);
    expect(saveManual(s, 85, result, '', '', 'manual', true)).toBe(false);
    expect(saveManual(s, 85, result, '', 'Potwierdzony wynik', 'manual', true)).toBe(true);
    expect(s.audit[0]?.lifecycle).toMatchObject({
      before: { phase: 'active', endDay: null },
      after: { phase: 'ended', endDay: 85 },
      confirmed: true,
    });
    expect(saveManual(s, 85, { pushups: 7, pullups: 7 }, '', 'Poprawa pomyłki')).toBe(false);
    expect(
      saveManual(s, 85, { pushups: 7, pullups: 7 }, '', 'Poprawa pomyłki', 'manual', true),
    ).toBe(true);
    expect(challengeLifecycle(s.challenge).phase).toBe('active');
    expect(s.audit[0]?.next).toMatchObject(result);
    expect(s.audit[1]?.lifecycle).toMatchObject({
      before: { endDay: 85 },
      after: { endDay: null },
      confirmed: true,
    });
    expect(s.challenge.start).toBe(DEMO_START);
  });
  it('a late earlier failure moves the end with confirmation and retains downstream sources', () => {
    const c = history();
    delete c.records[85];
    set(c, 120, { pushups: 0, pullups: 0 });
    const s = state(c);
    expect(correctionImpact(c, 85, { pushups: 7, pullups: 6 }).requiresConfirmation).toBe(true);
    expect(
      saveManual(s, 85, { pushups: 7, pullups: 6 }, '', 'Późne potwierdzenie', 'manual', true),
    ).toBe(true);
    expect(challengeLifecycle(c).endDay).toBe(85);
    expect(c.records[120]).toBeDefined();
    expect(s.audit.at(-1)?.lifecycle).toMatchObject({
      before: { endDay: 120 },
      after: { endDay: 85 },
    });
  });
  it('does not import after the ending, silently reopen, or discard publication source and audit', () => {
    const c = history();
    set(c, 85, { pushups: 0, pullups: 0 });
    const s = state(c);
    const total = challengeStats(c);
    syncPublication(s, publicationFixture('late', { description: '#TJM_D100' }));
    expect(s.publications[0]?.status).toBe('outside');
    expect(challengeStats(c)).toEqual(total);
    syncPublication(s, publicationFixture('correction'));
    expect(s.publications[1]?.status).toBe('conflict');
    expect(resolveConflict(s, 'YouTube:correction', 'candidate')).toBe(false);
    expect(
      resolveConflict(s, 'YouTube:correction', 'candidate', true, 'Potwierdzona pomyłka'),
    ).toBe(true);
    expect(s.audit.at(-1)?.lifecycle?.confirmed).toBe(true);
    expect(s.publications).toHaveLength(2);
    expect(challengeLifecycle(c).phase).toBe('active');
  });
  it('an imported failure needs review and keeping an empty earlier record never manufactures zero', () => {
    const c = history();
    delete c.records[85];
    const s = state(c);
    syncPublication(s, publicationFixture('failure', { description: '#TJM_D85_P7_U4' }));
    expect(s.publications[0]?.status).toBe('conflict');
    expect(c.records[85]).toBeUndefined();
    expect(resolveConflict(s, 'YouTube:failure', 'keep')).toBe(true);
    expect(c.records[85]).toBeUndefined();
    expect(s.publications[0]?.status).toBe('kept');
    expect(challengeLifecycle(c).phase).toBe('pending');
  });
  it('keeps elapsed thresholds pending across gaps and confirms only actually reached repetition thresholds', () => {
    const c = history();
    set(c, 80, { pushups: 1000, pullups: 6 });
    delete c.records[85];
    expect(milestones(c).find((m) => m.id === 'days-100')?.date).toBeUndefined();
    expect(milestones(c).find((m) => m.id === 'pushups-1000')?.date).toBe(addDays(c.start, 79));
    set(c, 85, { pushups: 7, pullups: 7 });
    expect(milestones(c).find((m) => m.id === 'days-100')?.date).toBe(addDays(c.start, 99));
    set(c, 70, { pushups: 5, pullups: 4 });
    expect(milestones(c).find((m) => m.id === 'pushups-1000')?.date).toBeUndefined();
  });
  it.each([
    [1, 15, 14, 2],
    [14, 15, 1, 2],
    [127, 141, 14, 11],
    [140, 141, 1, 11],
  ])('next increase for %s is %s', (day, next, inDays, goal) => {
    expect(nextIncrease(day)).toEqual({ day: next, inDays, goal });
  });
  it('exposes no restart, resume or new edition operations', () => {
    pinia = createPinia();
    setActivePinia(pinia);
    const store = useCommunityStore();
    expect(Object.keys(store).join(' ')).not.toMatch(/restart|resume|edition/i);
    store.setChallengeCase('not-started');
    expect(store.lifecycle?.phase).toBe('not-started');
  });
});
describe('isolated regression sequences requested in 01D.1.1', () => {
  it.each([undefined, 0, 4])(
    'replaces day 127 from %s through 10/10 → 15/12 → 15/12 in every projection',
    (initial) => {
      pinia = createPinia();
      setActivePinia(pinia);
      const store = useCommunityStore(),
        preview = useDemoPreviewStore();
      store.setAdmin(true);
      store.setChallengeCase('active');
      if (initial !== undefined)
        set(store.state.challenge, 127, { pushups: initial, pullups: initial });
      const before = store.stats!;
      for (const result of [
        { pushups: 10, pullups: 10 },
        { pushups: 15, pullups: 12 },
        { pushups: 15, pullups: 12 },
      ])
        expect(store.save(127, result, '', 'Kontrola sum')).toBe(true);
      expect(store.stats!.pushups - before.pushups).toBe(15 - (initial ?? 0));
      expect(store.stats!.pullups - before.pullups).toBe(12 - (initial ?? 0));
      expect(preview.publicHome.challenge).toMatchObject({
        data: {
          pushupsDone: 15,
          pullupsDone: 12,
          totalPushups: store.stats!.pushups,
          totalPullups: store.stats!.pullups,
        },
      });
      expect(trainingDay(store.state.challenge, store.state.challenge.today).record).toMatchObject({
        pushups: 15,
        pullups: 12,
      });
      expect(store.state.audit.map((e) => e.next?.pushups)).toEqual([10, 15, 15]);
      expect(store.state.audit.at(-1)?.previous).toMatchObject({ pushups: 15, pullups: 12 });
      expect(
        milestones(store.state.challenge).find((m) => m.id === 'pushups-1000')?.date,
      ).toBeUndefined();
    },
  );
  it.each(['candidate', 'keep'] as const)(
    'imports full → duplicate → second platform → 10/10 conflict → %s',
    (choice) => {
      const s = state(createChallenge());
      syncPublication(s, publicationFixture());
      const seven = challengeStats(s.challenge);
      const auditCount = s.audit.length;
      syncPublication(s, publicationFixture());
      expect(s.audit).toHaveLength(auditCount);
      syncPublication(s, scenarioPublication('second'));
      expect(challengeStats(s.challenge)).toEqual(seven);
      syncPublication(s, scenarioPublication('conflict'));
      expect(s.publications.at(-1)?.status).toBe('conflict');
      expect(resolveConflict(s, 'YouTube:conflict-85', choice)).toBe(true);
      const final = choice === 'candidate' ? 10 : 7;
      expect(s.challenge.records[85]).toMatchObject({ pushups: final, pullups: final });
      expect(challengeStats(s.challenge).pushups - seven.pushups).toBe(final - 7);
      expect(challengeStats(s.challenge).pullups - seven.pullups).toBe(final - 7);
      expect(syncLabels[s.publications.at(-1)!.status]).toBe(
        choice === 'candidate' ? 'Przyjęto nowy wynik' : 'Zachowano wcześniejszy wynik',
      );
    },
  );
});
