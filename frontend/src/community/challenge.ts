import { addDays } from './calendar';
import { dayNumber, target } from './progression';
export { dayNumber, target, plannedTotal } from './progression';
import { challengeLifecycle, failsTarget, meetsTarget } from './lifecycle';
export interface Result {
  pushups: number;
  pullups: number;
}
export interface Training extends Partial<Result> {
  day: number;
  source: 'manual' | 'sync' | 'fixture';
  note?: string;
  updatedAt: string;
}
export interface Challenge {
  start: string;
  today: string;
  records: Record<number, Training>;
}
export const validResult = (r: Result) =>
  Number.isSafeInteger(r.pushups) &&
  r.pushups >= 0 &&
  Number.isSafeInteger(r.pullups) &&
  r.pullups >= 0;
export const statusLabels = {
  completed: 'Zaliczony',
  partial: 'Niepełny cel',
  missed: 'Niezaliczony',
  progress: 'W trakcie',
  unknown: 'Oczekuje na potwierdzenie',
  upcoming: 'Nadchodzący',
  before: 'Przed startem',
  outside: 'Po zakończeniu wyzwania',
} as const;
export type DayStatus = keyof typeof statusLabels;
export const statusSymbols: Record<DayStatus, string> = {
  completed: '✓',
  partial: '◐',
  missed: '×',
  progress: '◷',
  unknown: '?',
  upcoming: '→',
  before: '–',
  outside: '—',
};
export function trainingDay(
  challenge: Challenge,
  date: string,
  lifecycle = challengeLifecycle(challenge),
) {
  const day = dayNumber(challenge.start, date);
  const goal = target(day);
  const record = day > 0 && date <= challenge.today ? challenge.records[day] : undefined;
  let status: DayStatus;
  if (day < 1) status = 'before';
  else if (lifecycle.endDay && day > lifecycle.endDay) status = 'outside';
  else if (date > challenge.today) status = 'upcoming';
  else if (meetsTarget(record, goal)) status = 'completed';
  else if (date === challenge.today) status = 'progress';
  else if (failsTarget(record, goal))
    status = record?.pushups === 0 && record.pullups === 0 ? 'missed' : 'partial';
  else status = 'unknown';
  return { date, day, goal: status === 'outside' ? 0 : goal, record, status };
}
export function challengeStats(challenge: Challenge) {
  const lifecycle = challengeLifecycle(challenge);
  const days = lifecycle.days;
  let completed = 0,
    partial = 0,
    missed = 0,
    unknown = 0,
    pushups = 0,
    pullups = 0,
    run = 0,
    longest = 0,
    covered = 0;
  for (let day = 1; day <= days; day++) {
    const d = trainingDay(challenge, addDays(challenge.start, day - 1), lifecycle);
    if (d.record) {
      pushups += d.record.pushups ?? 0;
      pullups += d.record.pullups ?? 0;
      if (
        day < lifecycle.calendarDay &&
        d.record.pushups !== undefined &&
        d.record.pullups !== undefined
      )
        covered++;
    }
    if (d.status === 'completed') {
      completed++;
      run++;
      longest = Math.max(longest, run);
    } else if (d.status !== 'progress') {
      run = 0;
      if (d.status === 'partial') partial++;
      if (d.status === 'missed') missed++;
      if (d.status === 'unknown') unknown++;
    }
  }
  const confirmed = completed + partial + missed;
  return {
    days,
    goal: target(days),
    pushups,
    pullups,
    total: pushups + pullups,
    completed,
    partial,
    missed,
    unknown,
    currentStreak: run,
    longestStreak: longest,
    success: confirmed ? Math.round((completed / confirmed) * 100) : null,
    covered,
    finished: Math.max(0, lifecycle.endDay ? days : days - 1),
  };
}
export { milestoneThresholds, milestones } from './milestones';
