import { describe, expect, it } from 'vitest';
import { addDays } from './calendar';
import {
  challengeStats,
  trainingDay,
  target,
  plannedTotal,
  type Challenge,
  type DayStatus,
} from './challenge';
import { calendarStatus, calendarStatuses } from './calendar-presentation';
import { challengeLifecycle } from './lifecycle';
import { milestoneCatalog, milestoneProgress, milestones } from './milestones';
import { saveManual, syncPublication, type SyncState } from './sync';
import { createChallenge, publicationFixture } from './fixtures';
import { formatNumber } from '../home/presentation';
const start = '1999-01-01';
function history(days: number): Challenge {
  const c: Challenge = { start, today: addDays(start, days - 1), records: {} };
  for (let day = 1; day <= days; day++)
    c.records[day] = {
      day,
      pushups: target(day),
      pullups: target(day),
      source: 'fixture',
      updatedAt: '',
    };
  return c;
}
const state = (challenge: Challenge): SyncState => ({ challenge, publications: [], audit: [] });
const row = (c: Challenge, id: string) => milestones(c).find((item) => item.id === id)!;
const exerciseThresholds = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
const dayThresholds = [1, 30, 100, 365, 500, 1000, 2000, 3650, 5000, 10000];
describe('approved milestone catalogue and boundaries', () => {
  it('has 28 ordered, unique stable IDs in categories 10/9/9', () => {
    expect(milestoneCatalog).toHaveLength(28);
    expect(new Set(milestoneCatalog.map((r) => r.id)).size).toBe(28);
    for (const [category, expected] of [
      ['days', dayThresholds],
      ['pushups', exerciseThresholds],
      ['pullups', exerciseThresholds],
    ] as const) {
      const rows = milestoneCatalog.filter((row) => row.category === category);
      expect(rows.map((r) => r.threshold)).toEqual(expected);
      expect(rows.map((r) => r.id)).toEqual(expected.map((value) => `${category}-${value}`));
    }
  });
  it.each(dayThresholds.flatMap((threshold) => [-1, 0, 1].map((delta) => ({ threshold, delta }))))(
    'day threshold $threshold at offset $delta',
    ({ threshold, delta }) => {
      const c = history(threshold + delta);
      expect(row(c, `days-${threshold}`).state).toBe(delta < 0 ? 'upcoming' : 'achieved');
      expect(row(c, `days-${threshold}`).date).toBe(
        delta < 0 ? undefined : addDays(start, threshold - 1),
      );
    },
  );
  it.each(
    (['pushups', 'pullups'] as const).flatMap((exercise) =>
      exerciseThresholds.flatMap((threshold) =>
        [-1, 0, 1].map((delta) => ({ exercise, threshold, delta })),
      ),
    ),
  )('$exercise threshold $threshold at offset $delta', ({ exercise, threshold, delta }) => {
    const c = history(1);
    c.records[1]![exercise] = threshold + delta;
    const r = row(c, `${exercise}-${threshold}`);
    expect(r.state).toBe(delta < 0 ? 'upcoming' : 'achieved');
    expect(r.date).toBe(delta < 0 ? undefined : start);
    const other = exercise === 'pushups' ? 'pullups' : 'pushups';
    expect(row(c, `${other}-1000`).state).toBe('upcoming');
    expect(challengeStats(c)[exercise]).toBe(threshold + delta);
  });
  it.each(
    exerciseThresholds.map(
      (threshold, i) =>
        [threshold, [161, 368, 523, 830, 1177, 1667, 2639, 3735, 5285][i]!] as const,
    ),
  )('planned threshold %s first crosses on day %s', (threshold, day) => {
    expect(plannedTotal(day - 1)).toBeLessThan(threshold);
    expect(plannedTotal(day)).toBeGreaterThanOrEqual(threshold);
    expect(plannedTotal(day) - plannedTotal(day - 1)).toBe(target(day));
    const c = history(day);
    expect(row(c, `pushups-${threshold}`).date).toBe(addDays(start, day - 1));
    expect(row(c, `pullups-${threshold}`).date).toBe(addDays(start, day - 1));
  });
  it('advances the next target independently, retains the last, and formats large numbers', () => {
    const c = history(1);
    c.records[1]!.pushups = 1000;
    c.records[1]!.pullups = 5000;
    const [, push, pull] = milestoneProgress(c).groups;
    expect(push).toMatchObject({
      value: 1000,
      goal: 5000,
      remaining: 4000,
      percent: 20,
      last: { id: 'pushups-1000' },
      next: { id: 'pushups-5000' },
    });
    expect(pull).toMatchObject({ value: 5000, goal: 10000, remaining: 5000, percent: 50 });
    expect(formatNumber(1000000).replace(/\s/g, ' ')).toBe('1 000 000');
  });
  it('keeps totals beyond the final milestone without inventing thresholds or capping duration', () => {
    const c = history(10020);
    const p = milestoneProgress(c);
    expect(p.groups.every((g) => g.complete && g.next === undefined && g.percent === 100)).toBe(
      true,
    );
    expect(p.groups[0]!.value).toBe(10020);
    expect(p.groups[1]!.value).toBe(plannedTotal(10020));
    expect(p.groups[1]!.value).toBeGreaterThan(1000000);
    expect(p.rows).toHaveLength(28);
  });
});
describe('certainty, historical corrections and unchanged lifecycle', () => {
  it('starts with zero progress and no fictitious dates even with stray future records', () => {
    const c = history(2);
    c.today = addDays(start, -1);
    const p = milestoneProgress(c);
    expect(p.rows.every((r) => r.state === 'upcoming' && !r.date)).toBe(true);
    expect(p.groups.map((g) => [g.value, g.goal])).toEqual([
      [0, 1],
      [0, 1000],
      [0, 1000],
    ]);
  });
  it('uses the confirmed continuous run, not the calendar day, for time progress', () => {
    const c = createChallenge();
    const p = milestoneProgress(c);
    expect(p.groups[0]).toMatchObject({ value: 84, goal: 100, remaining: 16 });
    expect(p.groups[1]).toMatchObject({ value: 631, goal: 1000, percent: 63.1 });
    expect(p.groups[2]).toMatchObject({ value: 623, goal: 1000, percent: 62.3 });
    expect(row(c, 'days-100').state).toBe('pending');
    expect(challengeLifecycle(c).endDay).toBeUndefined();
  });
  it('does not confirm a current day time milestone from the date alone', () => {
    const c = history(100);
    delete c.records[100];
    expect(row(c, 'days-100')).toMatchObject({ state: 'pending' });
    expect(milestoneProgress(c).groups[0]!.value).toBe(99);
  });
  it('marks a threshold and its date uncertain when an earlier missing day can change the end', () => {
    const c = history(100);
    delete c.records[20];
    c.records[80]!.pushups = 1000;
    expect(row(c, 'pushups-1000').state).toBe('pending');
    expect(row(c, 'pushups-1000').date).toBeUndefined();
    c.records[20] = { day: 20, pushups: 2, pullups: 2, source: 'fixture', updatedAt: '' };
    expect(row(c, 'pushups-1000')).toMatchObject({ state: 'achieved', date: addDays(start, 79) });
  });
  it('keeps achievements before a later gap and at a failing day; rejects post-end results', () => {
    const c = history(100);
    c.records[10]!.pushups = 1000;
    delete c.records[20];
    c.records[30]!.pushups = 0;
    c.records[31]!.pullups = 1000000;
    expect(row(c, 'pushups-1000')).toMatchObject({ state: 'achieved', date: addDays(start, 9) });
    expect(row(c, 'pullups-1000000').state).toBe('pending');
    c.records[20] = { day: 20, pushups: 2, pullups: 2, source: 'fixture', updatedAt: '' };
    expect(row(c, 'pullups-1000000').state).toBe('ended');
    expect(row(c, 'days-30').state).toBe('ended');
    c.records[30]!.pullups = 1000000;
    expect(row(c, 'pullups-1000000')).toMatchObject({
      state: 'achieved',
      date: addDays(start, 29),
    });
  });
  it('does not call missing ending exercise data a definitive unachieved threshold', () => {
    const c = history(100);
    c.records[50]!.pushups = 0;
    delete c.records[50]!.pullups;
    expect(row(c, 'pushups-1000').state).toBe('ended');
    expect(row(c, 'pullups-1000').state).toBe('pending');
    expect(row(c, 'days-100').state).toBe('ended');
  });
  it('recomputes attainment dates and revokes an overstated threshold after an audited correction', () => {
    const c = history(3);
    c.records[1]!.pushups = 999;
    c.records[2]!.pushups = 2;
    const s = state(c);
    expect(row(c, 'pushups-1000').date).toBe(addDays(start, 1));
    expect(saveManual(s, 1, { pushups: 1000, pullups: 1 }, '', 'Poprawa źródła')).toBe(true);
    expect(row(c, 'pushups-1000').date).toBe(start);
    expect(saveManual(s, 1, { pushups: 1, pullups: 1 }, '', 'Usunięcie pomyłki')).toBe(true);
    expect(row(c, 'pushups-1000').state).toBe('upcoming');
    expect(s.audit).toHaveLength(2);
  });
  it('still requires confirmation for a changed end and never doubles an imported result', () => {
    const c = history(100);
    const s = state(c);
    delete c.records[85];
    syncPublication(
      s,
      publicationFixture('milestone-import', { description: '#TJM_D85_P1000_U7' }),
    );
    expect(row(c, 'pushups-1000').state).toBe('achieved');
    const totals = challengeStats(c);
    syncPublication(
      s,
      publicationFixture('milestone-import', { description: '#TJM_D85_P1000_U7' }),
    );
    expect(challengeStats(c)).toEqual(totals);
    expect(saveManual(s, 20, { pushups: 0, pullups: 0 }, '', 'Korekta')).toBe(false);
    expect(
      saveManual(s, 20, { pushups: 0, pullups: 0 }, '', 'Potwierdzona korekta', 'manual', true),
    ).toBe(true);
    expect(row(c, 'days-30').state).toBe('ended');
    expect(s.audit.at(-1)?.lifecycle?.confirmed).toBe(true);
  });
});
describe('four public calendar categories', () => {
  it.each([
    ['completed', 'completed'],
    ['partial', 'ended'],
    ['missed', 'ended'],
    ['progress', 'pending'],
    ['unknown', 'pending'],
    ['before', 'outside'],
    ['upcoming', 'outside'],
    ['outside', 'outside'],
  ] as const)('maps %s to %s without dropping domain states', (status, expected) => {
    const c = history(3);
    const life = challengeLifecycle(c);
    if (status === 'partial' || status === 'missed') life.endDay = 2;
    const day = { ...trainingDay(c, addDays(start, 1)), status: status as DayStatus };
    expect(calendarStatus(day, life)).toBe(expected);
    expect(Object.keys(calendarStatuses)).toHaveLength(4);
    expect(calendarStatuses.outside.symbol).toBe('');
  });
  it('moves the sole end marker after an earlier gap is confirmed and preserves earlier unknown days', () => {
    const c = history(60);
    delete c.records[10];
    delete c.records[20];
    c.records[50]!.pushups = 0;
    const markers = () =>
      Array.from({ length: 60 }, (_, i) =>
        calendarStatus(trainingDay(c, addDays(start, i)), challengeLifecycle(c)),
      );
    expect(markers().filter((s) => s === 'ended')).toHaveLength(1);
    expect(markers()[49]).toBe('ended');
    expect(markers()[9]).toBe('pending');
    const s = state(c);
    expect(
      saveManual(
        s,
        20,
        { pushups: 0, pullups: 0 },
        '',
        'Uzupełnienie wcześniejszej luki',
        'manual',
        true,
      ),
    ).toBe(true);
    expect(markers()[19]).toBe('ended');
    expect(markers()[49]).toBe('outside');
    expect(markers().filter((s) => s === 'ended')).toHaveLength(1);
    expect(markers()[9]).toBe('pending');
  });
  it('shows ? for current partial data and no status for future and pre-start dates', () => {
    const c = history(30);
    c.records[30]!.pullups = 0;
    const life = challengeLifecycle(c);
    expect(calendarStatus(trainingDay(c, c.today), life)).toBe('pending');
    for (const date of [addDays(start, -1), addDays(c.today, 1)])
      expect(calendarStatuses[calendarStatus(trainingDay(c, date), life)].symbol).toBe('');
  });
});
