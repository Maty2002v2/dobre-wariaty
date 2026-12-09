import { getTimes } from 'suncalc';
import type { ResolvedTheme } from './preferences';

export const SOLAR_LOCATION = {
  latitude: 52.2297,
  longitude: 21.0122,
  timeZone: 'Europe/Warsaw',
  city: 'Warszawa',
} as const;
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SOLAR_LOCATION.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const wallClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SOLAR_LOCATION.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const clock = new Intl.DateTimeFormat('pl-PL', {
  timeZone: SOLAR_LOCATION.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export function warsawDateKey(date: Date): string {
  return calendar.format(date);
}
export function formatWarsawTime(date: Date): string {
  return clock.format(date);
}
export function formatWarsawDateTime(date: Date): string {
  return `${warsawDateKey(date)} · ${formatWarsawTime(date)}`;
}
export function warsawWallTime(date: Date): string {
  return wallClock.format(date).replace(' ', 'T');
}

export interface SolarSnapshot {
  date: string;
  sunrise: Date;
  sunset: Date;
  nextChange: Date;
  theme: ResolvedTheme;
}
export function solarEvents(dateKey: string): { sunrise: Date; sunset: Date } {
  // Noon UTC anchors the selected Warsaw calendar day, regardless of the device zone or DST.
  const anchor = new Date(`${dateKey}T12:00:00Z`);
  if (!Number.isFinite(anchor.getTime())) throw new Error('Invalid solar date');
  const { sunrise, sunset } = getTimes(
    anchor,
    SOLAR_LOCATION.latitude,
    SOLAR_LOCATION.longitude,
    0,
    0,
  );
  if (
    !sunrise ||
    !sunset ||
    !Number.isFinite(sunrise.getTime()) ||
    !Number.isFinite(sunset.getTime()) ||
    sunrise >= sunset
  ) {
    throw new Error('Solar calculation unavailable');
  }
  return { sunrise, sunset };
}
export function getSolarSnapshot(now: Date): SolarSnapshot {
  const date = warsawDateKey(now);
  const { sunrise, sunset } = solarEvents(date);
  const day = now >= sunrise && now < sunset;
  const tomorrow = new Date(`${date}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const nextChange =
    now < sunrise
      ? sunrise
      : day
        ? sunset
        : solarEvents(tomorrow.toISOString().slice(0, 10)).sunrise;
  return { date, sunrise, sunset, nextChange, theme: day ? 'light' : 'dark' };
}
export function safeSolarSnapshot(now: Date): SolarSnapshot | null {
  try {
    return getSolarSnapshot(now);
  } catch {
    return null;
  }
}

/** Resolve a Warsaw wall-clock input; DST gaps are rejected, repeated times choose the earlier instant. */
export function parseWarsawDateTime(value: string): Date | null {
  if (!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const utcWall = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(utcWall)) return null;
  const candidates = new Set<number>();
  for (const hours of [-36, 0, 36]) {
    const probe = new Date(utcWall + hours * 3600000);
    const offset = Date.parse(`${warsawWallTime(probe)}Z`) - probe.getTime();
    const candidate = utcWall - offset;
    if (warsawWallTime(new Date(candidate)).slice(0, 16) === value) candidates.add(candidate);
  }
  return candidates.size ? new Date(Math.min(...candidates)) : null;
}
