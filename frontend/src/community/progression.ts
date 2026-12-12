import { ordinal } from './calendar';

export const dayNumber = (start: string, date: string) => ordinal(date) - ordinal(start) + 1;
export function target(day: number) {
  if (!Number.isSafeInteger(day) || day < 1) return 0;
  return 1 + Math.floor((day - 1) / 14);
}
export function plannedTotal(days: number) {
  if (!Number.isSafeInteger(days) || days < 0 || days > 1000000) throw new Error('Invalid horizon');
  const q = Math.floor(days / 14),
    r = days % 14;
  return (14 * q * (q + 1)) / 2 + r * (q + 1);
}
