import { describe, expect, it } from 'vitest';
import reference from '../../../tests/fixtures/usno-warsaw.json';
import {
  formatWarsawTime,
  getSolarSnapshot,
  parseWarsawDateTime,
  safeSolarSnapshot,
  solarEvents,
  warsawDateKey,
  warsawWallTime,
} from './solar';

describe('Warsaw solar calendar', () => {
  it.each(reference)(
    'agrees within two minutes with independent USNO observations: $source',
    ({ response }) => {
      const data = response.properties.data;
      const key = `${data.year}-${String(data.month).padStart(2, '0')}-${String(data.day).padStart(2, '0')}`;
      const events = solarEvents(key);
      for (const [phenomenon, event] of [
        ['Rise', 'sunrise'],
        ['Set', 'sunset'],
      ] as const) {
        const expected = data.sundata.find((value) => value.phen === phenomenon);
        if (!expected) throw new Error('Incomplete independent reference');
        const instant = Date.parse(`${key}T${expected.time}:00Z`);
        expect(Math.abs(events[event].getTime() - instant)).toBeLessThan(120000);
      }
    },
  );

  it.each(['2026-06-21', '2026-12-21'])(
    'uses inclusive sunrise and exclusive sunset in %s',
    (date) => {
      const { sunrise, sunset } = solarEvents(date);
      expect(getSolarSnapshot(new Date(sunrise.getTime() - 1)).theme).toBe('dark');
      expect(getSolarSnapshot(sunrise).theme).toBe('light');
      expect(getSolarSnapshot(new Date(sunrise.getTime() + 1)).theme).toBe('light');
      expect(getSolarSnapshot(new Date(sunset.getTime() - 1)).theme).toBe('light');
      expect(getSolarSnapshot(sunset).theme).toBe('dark');
      expect(getSolarSnapshot(new Date(sunset.getTime() + 1)).theme).toBe('dark');
      expect(getSolarSnapshot(sunrise).nextChange).toEqual(sunset);
      expect(getSolarSnapshot(sunset).nextChange.getTime()).toBeGreaterThan(sunset.getTime());
    },
  );

  it('uses the Polish calendar day around UTC midnight and New Year', () => {
    expect(warsawDateKey(new Date('2026-06-21T22:30:00Z'))).toBe('2026-06-22');
    expect(getSolarSnapshot(new Date('2026-12-31T23:30:00Z')).date).toBe('2027-01-01');
    const before = getSolarSnapshot(new Date('2026-06-21T21:59:59Z'));
    const after = getSolarSnapshot(new Date('2026-06-21T22:00:00Z'));
    expect(before.nextChange).toEqual(after.sunrise);
  });

  it.each([
    ['2026-03-29T00:59:00Z', '01:59'],
    ['2026-03-29T01:00:00Z', '03:00'],
    ['2026-10-25T00:59:00Z', '02:59'],
    ['2026-10-25T01:00:00Z', '02:00'],
  ])('handles the Warsaw DST transition %s', (instant, expected) => {
    expect(formatWarsawTime(new Date(instant))).toBe(expected);
  });

  it('parses Warsaw wall time without device timezone and defines DST ambiguities', () => {
    expect(parseWarsawDateTime('2026-06-21T12:00')?.toISOString()).toBe('2026-06-21T10:00:00.000Z');
    expect(parseWarsawDateTime('2026-12-21T12:00')?.toISOString()).toBe('2026-12-21T11:00:00.000Z');
    expect(parseWarsawDateTime('2026-03-29T02:30')).toBeNull();
    expect(parseWarsawDateTime('2026-10-25T02:30')?.toISOString()).toBe('2026-10-25T00:30:00.000Z');
    expect(warsawWallTime(new Date('2026-10-25T00:30:00Z'))).toBe('2026-10-25T02:30:00');
  });

  it.each(['', '2026-02-31T12:00', '2026-13-01T12:00', 'invalid', '1999-01-01T12:00'])(
    'rejects invalid simulation inputs %s',
    (value) => {
      expect(parseWarsawDateTime(value)).toBeNull();
    },
  );

  it('exposes an explicit unavailable state for invalid calculations', () => {
    expect(safeSolarSnapshot(new Date(NaN))).toBeNull();
  });
});
