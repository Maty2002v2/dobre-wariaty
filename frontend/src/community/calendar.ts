// Civil dates are UTC ordinals, not elapsed Warsaw hours (DST-safe).
const DAY = 86400000;
export function ordinal(date: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid civil date');
  const value = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(value) || new Date(value).toISOString().slice(0, 10) !== date)
    throw new Error('Invalid civil date');
  return value / DAY;
}
export function addDays(date: string, days: number) {
  return new Date((ordinal(date) + days) * DAY).toISOString().slice(0, 10);
}
export function warsawDate(instant: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (key: string) => parts.find((p) => p.type === key)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export const warsawMonth = (instant: Date) => warsawDate(instant).slice(0, 7);
export function monthDays(month: string) {
  const first = `${month}-01`;
  ordinal(first);
  const next = new Date(`${first}T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const length = ordinal(next.toISOString().slice(0, 10)) - ordinal(first);
  return Array.from({ length }, (_, i) => addDays(first, i));
}
export function monthLabel(month: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));
}
export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
