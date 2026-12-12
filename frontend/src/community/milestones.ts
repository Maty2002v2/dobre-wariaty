import type { Challenge } from './challenge';
import { addDays } from './calendar';
import { challengeLifecycle } from './lifecycle';

export const milestoneGroups = [
  { key: 'days', label: 'Czas na szlaku', unit: 'dni' },
  { key: 'pushups', label: 'Wykonane pompki', unit: 'pompek' },
  { key: 'pullups', label: 'Wykonane podciągnięcia', unit: 'podciągnięć' },
] as const;
export type MilestoneCategory = (typeof milestoneGroups)[number]['key'];
const timeSteps = [
  [1, 'Początek przygody'],
  [30, 'Pierwszy miesiąc'],
  [100, 'Sto dni konsekwencji'],
  [365, 'Pierwszy rok'],
  [500, 'Pół tysiąca dni'],
  [1000, 'Tysiąc dni na szlaku'],
  [2000, 'Dwa tysiące dni'],
  [3650, 'Dekada systematyczności'],
  [5000, 'Pięć tysięcy dni'],
  [10000, 'Dziesięć tysięcy dni'],
] as const;
const repetitionSteps = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000] as const;
export interface MilestoneDefinition {
  id: string;
  category: MilestoneCategory;
  threshold: number;
  name?: string;
}
export const milestoneCatalog: readonly MilestoneDefinition[] = [
  ...timeSteps.map(([threshold, name]) => ({
    id: `days-${threshold}`,
    category: 'days' as const,
    threshold,
    name,
  })),
  ...(['pushups', 'pullups'] as const).flatMap((category) =>
    repetitionSteps.map((threshold) => ({ id: `${category}-${threshold}`, category, threshold })),
  ),
];
// Compatibility projection; the catalogue remains the sole threshold definition.
export const milestoneThresholds = Object.fromEntries(
  milestoneGroups.map((group) => [
    group.key,
    milestoneCatalog.filter((row) => row.category === group.key).map((row) => row.threshold),
  ]),
) as Record<MilestoneCategory, number[]>;
export const milestoneStateLabels = {
  achieved: 'Zdobyty',
  upcoming: 'Przed nami',
  pending: 'Oczekuje na potwierdzenie',
  ended: 'Nieosiągnięty — wyzwanie zakończone',
} as const;
export type MilestoneState = keyof typeof milestoneStateLabels;
export interface Milestone extends MilestoneDefinition {
  label: string;
  state: MilestoneState;
  date?: string;
}
const number = (value: number) => value.toLocaleString('pl-PL', { useGrouping: true });
export function milestoneLabel(row: MilestoneDefinition) {
  return `${number(row.threshold)} ${row.category === 'days' ? (row.threshold === 1 ? 'dzień' : 'dni') : row.category === 'pushups' ? 'pompek' : 'podciągnięć'}`;
}
/** Known totals and achievement certainty are separate: an earlier gap can move the end. */
export function milestoneProgress(challenge: Challenge) {
  const lifecycle = challengeLifecycle(challenge);
  const firstGap = lifecycle.pendingDays[0];
  const crossings: Record<string, { day: number; certain: boolean }> = {};
  const totals = { days: lifecycle.confirmedRun, pushups: 0, pullups: 0 };
  const missing = { pushups: false, pullups: false };
  for (let day = 1; day <= lifecycle.days; day++) {
    const record = challenge.records[day];
    for (const exercise of ['pushups', 'pullups'] as const) {
      const value = record?.[exercise];
      if (value !== undefined) totals[exercise] += value;
      // An unfinished current day is not an unresolved historical gap.
      else if (day < lifecycle.calendarDay) missing[exercise] = true;
      for (const threshold of milestoneThresholds[exercise]) {
        const id = `${exercise}-${threshold}`;
        if (!crossings[id] && totals[exercise] >= threshold)
          crossings[id] = {
            day,
            certain: !missing[exercise] && (firstGap === undefined || firstGap >= day),
          };
      }
    }
  }
  const rows: Milestone[] = milestoneCatalog.map((definition) => {
    let state: MilestoneState = 'upcoming';
    let date: string | undefined;
    if (definition.category === 'days') {
      if (definition.threshold <= totals.days) {
        state = 'achieved';
        date = addDays(challenge.start, definition.threshold - 1);
      } else if (lifecycle.endDay && definition.threshold >= lifecycle.endDay) state = 'ended';
      else if (definition.threshold <= lifecycle.days) state = 'pending';
    } else {
      const crossing = crossings[definition.id];
      if (crossing?.certain) {
        state = 'achieved';
        date = addDays(challenge.start, crossing.day - 1);
      } else if (crossing || missing[definition.category]) state = 'pending';
      else if (lifecycle.endDay) state = 'ended';
    }
    return { ...definition, label: milestoneLabel(definition), state, ...(date ? { date } : {}) };
  });
  const groups = milestoneGroups.map((group) => {
    const items = rows.filter((row) => row.category === group.key);
    const last = items.filter((row) => row.state === 'achieved').at(-1);
    const next = items.find((row) => row.state !== 'achieved');
    const goal = (next ?? items.at(-1))!.threshold;
    const value = totals[group.key];
    return {
      ...group,
      items,
      last,
      next,
      value,
      goal,
      complete: !next,
      percent: Math.min(100, Math.max(0, (value / goal) * 100)),
      remaining: Math.max(0, goal - value),
    };
  });
  return { rows, groups, lifecycle, uncertain: rows.some((row) => row.state === 'pending') };
}
export const milestones = (challenge: Challenge) => milestoneProgress(challenge).rows;
