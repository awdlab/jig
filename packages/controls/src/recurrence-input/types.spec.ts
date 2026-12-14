import { describe, expect, it } from 'vitest';

import { recurrenceRuleErrors, weekdayOf } from './types';

const start = Temporal.PlainDate.from('2026-12-16');

describe('recurrenceRuleErrors', () => {
  it('accepts a single date', () => expect(recurrenceRuleErrors({ start })).toEqual([]));
  it('accepts a full weekly rule', () =>
    expect(
      recurrenceRuleErrors({ start, freq: 'weekly', interval: 2, byDay: ['mo'], end: { count: 3 } })
    ).toEqual([]));
  it('rejects pattern fields without freq', () =>
    expect(recurrenceRuleErrors({ start, interval: 2 })).toHaveLength(1));
  it('rejects hourly on a date-only start', () =>
    expect(recurrenceRuleErrors({ start, freq: 'hourly' })).toHaveLength(1));
  it('rejects byDay outside weekly and monthly outside monthly', () =>
    expect(
      recurrenceRuleErrors({ start, freq: 'daily', byDay: ['mo'], monthly: { byMonthDay: 3 } })
    ).toHaveLength(2));
  it('rejects interval < 1', () =>
    expect(recurrenceRuleErrors({ start, freq: 'daily', interval: 0 })).toHaveLength(1));
  it('rejects a non-integer interval', () =>
    expect(recurrenceRuleErrors({ start, freq: 'daily', interval: 1.5 })).toHaveLength(1));
  it('rejects count < 1', () =>
    expect(recurrenceRuleErrors({ start, freq: 'daily', end: { count: 0 } })).toHaveLength(1));
  it('rejects until of a different type than start', () =>
    expect(
      recurrenceRuleErrors({
        start,
        freq: 'daily',
        end: { until: Temporal.ZonedDateTime.from('2026-12-20T10:00[UTC]') },
      })
    ).toHaveLength(1));
});

describe('weekdayOf', () => {
  it('maps a PlainDate', () => expect(weekdayOf(start)).toBe('we'));
  it('maps a ZonedDateTime', () =>
    expect(weekdayOf(Temporal.ZonedDateTime.from('2026-12-20T10:00[UTC]'))).toBe('su'));
});

describe('recurrenceRuleErrors monthly and byDay', () => {
  const monthly = (m: object) =>
    recurrenceRuleErrors({ start, freq: 'monthly', monthly: m as never });
  it.each([0, -1, 32, 1.5])('rejects byMonthDay %s', day =>
    expect(monthly({ byMonthDay: day })).toHaveLength(1)
  );
  it('accepts byMonthDay 1 and 31', () => {
    expect(monthly({ byMonthDay: 1 })).toEqual([]);
    expect(monthly({ byMonthDay: 31 })).toEqual([]);
  });
  it('rejects an unsupported nth or weekday', () => {
    expect(monthly({ weekday: 'mo', nth: 5 })).toHaveLength(1);
    expect(monthly({ weekday: 'xx', nth: 1 })).toHaveLength(1);
    expect(monthly({ weekday: 'mo', nth: -1 })).toEqual([]);
  });
  it('rejects duplicate weekdays', () =>
    expect(recurrenceRuleErrors({ start, freq: 'weekly', byDay: ['mo', 'mo'] })).toHaveLength(1));
});
