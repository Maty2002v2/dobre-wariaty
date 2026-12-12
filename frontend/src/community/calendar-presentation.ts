import type { trainingDay } from './challenge';
import type { challengeLifecycle } from './lifecycle';

export const calendarStatuses = {
  completed: { symbol: '✓', label: 'Zaliczony' },
  pending: { symbol: '?', label: 'Oczekuje na potwierdzenie' },
  ended: { symbol: '×', label: 'Koniec wyzwania' },
  outside: { symbol: '', label: 'Poza aktywnym okresem' },
} as const;
export type CalendarStatus = keyof typeof calendarStatuses;
/** Presentation only; domain statuses and the lifecycle remain unchanged. */
export function calendarStatus(
  day: ReturnType<typeof trainingDay>,
  lifecycle: ReturnType<typeof challengeLifecycle>,
): CalendarStatus {
  if (day.day === lifecycle.endDay) return 'ended';
  if (['before', 'upcoming', 'outside'].includes(day.status)) return 'outside';
  return day.status === 'completed' ? 'completed' : 'pending';
}
