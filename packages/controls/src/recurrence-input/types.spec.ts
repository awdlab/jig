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
  it('rejects byDay outside weekly and pattern outside monthly/yearly', () =>
    expect(
      recurrenceRuleErrors({ start, freq: 'daily', byDay: ['mo'], pattern: { byMonthDay: 3 } })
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

describe('recurrenceRuleErrors pattern and byDay', () => {
  const monthly = (m: object) =>
    recurrenceRuleErrors({ start, freq: 'monthly', pattern: m as never });
  it.each([0, -2, 32, 1.5])('rejects byMonthDay %s', day =>
    expect(monthly({ byMonthDay: day })).toHaveLength(1)
  );
  it('accepts byMonthDay 1 and 31', () => {
    expect(monthly({ byMonthDay: 1 })).toEqual([]);
    expect(monthly({ byMonthDay: 31 })).toEqual([]);
  });
  it('rejects an unsupported nth or weekday', () => {
    expect(monthly({ nth: 5, day: 'mo' })).toHaveLength(1);
    expect(monthly({ nth: 1, day: 'xx' })).toHaveLength(1);
    expect(monthly({ nth: -1, day: 'mo' })).toEqual([]);
  });
  it('rejects duplicate weekdays', () =>
    expect(recurrenceRuleErrors({ start, freq: 'weekly', byDay: ['mo', 'mo'] })).toHaveLength(1));
});

describe('recurrenceRuleErrors patterns and months', () => {
  const errors = (r: object) => recurrenceRuleErrors({ start, ...r } as never);
  it('accepts the new pattern shapes', () => {
    const ok = (r: object) => expect(errors(r)).toEqual([]);
    ok({ freq: 'monthly', pattern: { byMonthDay: -1 } });
    ok({ freq: 'monthly', pattern: { nth: -1, day: 'weekday' } });
    ok({ freq: 'monthly', pattern: { nth: 1, day: 'weekendDay' } });
    ok({ freq: 'yearly', month: 5, pattern: { nth: 2, day: 'su' } });
    ok({ freq: 'yearly', month: 2, pattern: { byMonthDay: 29 } });
    ok({ start: Temporal.PlainDate.from('2026-01-29'), freq: 'yearly', month: 2 });
  });
  it('rejects invalid patterns and months', () => {
    const bad = (r: object) => expect(errors(r)).toHaveLength(1);
    bad({ freq: 'monthly', pattern: { byMonthDay: 0 } });
    bad({ freq: 'monthly', pattern: { byMonthDay: -2 } });
    bad({ freq: 'monthly', pattern: { nth: 5, day: 'mo' } });
    bad({ freq: 'monthly', pattern: { nth: 1, day: 'day' } });
    bad({ freq: 'weekly', pattern: { byMonthDay: 1 } });
    bad({ freq: 'monthly', month: 5 });
    bad({ freq: 'yearly', month: 13 });
    bad({ freq: 'yearly', month: 0 });
    bad({ freq: 'yearly', month: 2.5 });
    bad({ freq: 'yearly', month: 2, pattern: { byMonthDay: 30 } });
    bad({ freq: 'yearly', month: 4, pattern: { byMonthDay: 31 } });
    bad({ start: Temporal.PlainDate.from('2026-01-31'), freq: 'yearly', month: 2 });
    bad({
      start: Temporal.PlainDate.from('2026-02-10'),
      freq: 'yearly',
      pattern: { byMonthDay: 30 },
    });
  });
});
