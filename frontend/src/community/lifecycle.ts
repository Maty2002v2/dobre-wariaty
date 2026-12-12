import { addDays } from './calendar';
import type { Challenge, Result } from './challenge';
import { dayNumber, target } from './progression';

export const lifecycleLabels = {
  'not-started': 'Przed rozpoczęciem',
  active: 'W trakcie',
  pending: 'Oczekuje na potwierdzenie wyników',
  ended: 'Wyzwanie zakończone',
} as const;
export type ChallengePhase = keyof typeof lifecycleLabels;
export function meetsTarget(result: Partial<Result> | undefined, goal: number) {
  return (
    result?.pushups !== undefined &&
    result.pullups !== undefined &&
    result.pushups >= goal &&
    result.pullups >= goal
  );
}
export function failsTarget(result: Partial<Result> | undefined, goal: number) {
  return (
    (result?.pushups !== undefined && result.pushups < goal) ||
    (result?.pullups !== undefined && result.pullups < goal)
  );
}
/** Civil days are supplied by the deterministic demo clock, independent of solar. */
export function challengeLifecycle(challenge: Challenge) {
  const calendarDay = Math.max(0, dayNumber(challenge.start, challenge.today));
  let endDay: number | undefined;
  const pendingDays: number[] = [];
  let confirmedRun = 0;
  for (let day = 1; day < calendarDay; day++) {
    const result = challenge.records[day];
    if (failsTarget(result, target(day))) {
      endDay = day;
      break;
    }
    if (!meetsTarget(result, target(day))) pendingDays.push(day);
    else if (!pendingDays.length) confirmedRun++;
  }
  if (
    !endDay &&
    !pendingDays.length &&
    calendarDay &&
    meetsTarget(challenge.records[calendarDay], target(calendarDay))
  )
    confirmedRun++;
  const days = endDay ?? calendarDay;
  const phase: ChallengePhase = !days
    ? 'not-started'
    : endDay
      ? 'ended'
      : pendingDays.length
        ? 'pending'
        : 'active';
  const endDate = endDay ? addDays(challenge.start, endDay - 1) : undefined;
  const last = endDay ? challenge.records[endDay] : undefined;
  const reason = endDay
    ? [
        last?.pushups !== undefined && last.pushups < target(endDay)
          ? `Pompki: ${last.pushups} / ${target(endDay)}`
          : '',
        last?.pullups !== undefined && last.pullups < target(endDay)
          ? `Podciągnięcia: ${last.pullups} / ${target(endDay)}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;
  const excludedDays = Object.keys(challenge.records)
    .map(Number)
    .filter((day) => !!endDay && day > endDay)
    .sort((a, b) => a - b);
  return {
    phase,
    calendarDay,
    days,
    endDay,
    endDate,
    goal: target(days),
    pendingDays,
    confirmedRun,
    completeHistory:
      !pendingDays.length && (!last || (last.pushups !== undefined && last.pullups !== undefined)),
    reason,
    excludedDays,
  };
}
export function nextIncrease(day: number) {
  const nextDay = target(day) * 14 + 1;
  return { day: nextDay, inDays: nextDay - day, goal: target(nextDay) };
}
export type EndingSnapshot = {
  phase: ChallengePhase;
  endDay: number | null;
  endDate: string | null;
};
export function endingSnapshot(challenge: Challenge): EndingSnapshot {
  const state = challengeLifecycle(challenge);
  return { phase: state.phase, endDay: state.endDay ?? null, endDate: state.endDate ?? null };
}
export function correctionImpact(challenge: Challenge, day: number, result: Result) {
  const before = endingSnapshot(challenge);
  const after = endingSnapshot({
    ...challenge,
    records: { ...challenge.records, [day]: { day, ...result, source: 'manual', updatedAt: '' } },
  });
  return { before, after, requiresConfirmation: before.endDay !== after.endDay };
}
