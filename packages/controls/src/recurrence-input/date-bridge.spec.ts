import { describe, expect, it } from 'vitest';

import { fromDate, toDate } from './date-bridge';

describe('date bridge', () => {
  it('round-trips a PlainDate', () => {
    const x = Temporal.PlainDate.from('2026-12-16');
    expect(fromDate(toDate(x), x).toString()).toBe(x.toString());
  });
  it('round-trips a Berlin ZonedDateTime', () => {
    const x = Temporal.ZonedDateTime.from('2026-12-16T09:30[Europe/Berlin]');
    expect(fromDate(toDate(x), x).toString()).toBe(x.toString());
  });
  it('keeps New York wall-clock time regardless of the machine zone', () => {
    const x = Temporal.ZonedDateTime.from('2026-07-01T10:00[America/New_York]');
    const back = fromDate(toDate(x), { timeZone: 'America/New_York' }) as Temporal.ZonedDateTime;
    expect(back.hour).toBe(10);
    expect(back.timeZoneId).toBe('America/New_York');
  });
  it('creates a PlainDate from the local date', () => {
    expect(fromDate(new Date(2026, 11, 16, 23, 59), 'date').toString()).toBe('2026-12-16');
  });
});
