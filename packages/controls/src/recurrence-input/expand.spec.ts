import { describe, expect, it } from 'vitest';

import { JigError } from '@awdlab/jig/utils';

import { expandRecurrence, firstMatch } from './expand';
import type { RecurrenceRange } from './expand';
import type { RecurrenceRule } from './types';

const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(s);
const dates: RecurrenceRange = { from: d('1900-01-01'), to: d('2100-01-01') };
const zoned: RecurrenceRange = {
  from: z('1900-01-01T00:00[Europe/Berlin]'),
  to: z('2100-01-01T00:00[Europe/Berlin]'),
};
const ex = (rule: RecurrenceRule, from: string, to: string) =>
  expandRecurrence(rule, { from: d(from), to: d(to) }).map(String);
const expand = (rule: RecurrenceRule, range = dates, limit?: number) =>
  expandRecurrence(rule, range, limit).map(String);

describe('expandRecurrence', () => {
  it('single', () => {
    expect(expand({ start: d('2026-12-24') })).toEqual(['2026-12-24']);
    expect(
      expand({ start: d('2026-12-24') }, { from: d('2027-01-01'), to: d('2028-01-01') })
    ).toEqual([]);
  });

  it('daily count', () => {
    expect(expand({ start: d('2026-12-16'), freq: 'daily', end: { count: 3 } })).toEqual([
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
  });

  it('weekly byDay', () => {
    expect(
      expand({ start: d('2026-12-16'), freq: 'weekly', byDay: ['mo', 'we'], end: { count: 4 } })
    ).toEqual(['2026-12-16', '2026-12-21', '2026-12-23', '2026-12-28']);
  });

  it('weekly interval 2 + WKST (RFC 5545 §3.3.10 example)', () => {
    const rule: RecurrenceRule = {
      start: d('1997-08-05'),
      freq: 'weekly',
      interval: 2,
      byDay: ['tu', 'su'],
      end: { count: 4 },
    };
    expect(expand({ ...rule, weekStart: 'mo' })).toEqual([
      '1997-08-05',
      '1997-08-10',
      '1997-08-19',
      '1997-08-24',
    ]);
    expect(expand({ ...rule, weekStart: 'su' })).toEqual([
      '1997-08-05',
      '1997-08-17',
      '1997-08-19',
      '1997-08-31',
    ]);
  });

  it('start not matching pattern', () => {
    expect(
      expand({ start: d('2026-12-16'), freq: 'weekly', byDay: ['fr'], end: { count: 2 } })
    ).toEqual(['2026-12-16', '2026-12-18']);
  });

  it('monthly 31st skips', () => {
    expect(
      expand({
        start: d('2027-01-31'),
        freq: 'monthly',
        pattern: { byMonthDay: 31 },
        end: { count: 3 },
      })
    ).toEqual(['2027-01-31', '2027-03-31', '2027-05-31']);
  });

  it('monthly 2nd Tue', () => {
    expect(
      expand({
        start: d('2026-12-08'),
        freq: 'monthly',
        pattern: { nth: 2, day: 'tu' },
        end: { count: 3 },
      })
    ).toEqual(['2026-12-08', '2027-01-12', '2027-02-09']);
  });

  it('monthly last Fri', () => {
    expect(
      expand({
        start: d('2026-12-25'),
        freq: 'monthly',
        pattern: { nth: -1, day: 'fr' },
        end: { count: 2 },
      })
    ).toEqual(['2026-12-25', '2027-01-29']);
  });

  it('yearly Feb 29', () => {
    expect(expand({ start: d('2028-02-29'), freq: 'yearly', end: { count: 2 } })).toEqual([
      '2028-02-29',
      '2032-02-29',
    ]);
  });

  it('until inclusive', () => {
    expect(
      expand({ start: d('2026-12-16'), freq: 'daily', end: { until: d('2026-12-18') } })
    ).toEqual(['2026-12-16', '2026-12-17', '2026-12-18']);
  });

  it('DST', () => {
    const result = expand(
      { start: z('2027-03-24T10:00[Europe/Berlin]'), freq: 'weekly', end: { count: 2 } },
      zoned
    );
    expect(result[1]).toBe(z('2027-03-31T10:00[Europe/Berlin]').toString());
  });

  it('hourly exact across fall-back', () => {
    const [a, b, c] = expandRecurrence(
      { start: z('2027-10-31T01:00[Europe/Berlin]'), freq: 'hourly', end: { count: 3 } },
      zoned
    ) as Temporal.ZonedDateTime[];
    expect(b!.epochMilliseconds - a!.epochMilliseconds).toBe(3_600_000);
    expect(c!.epochMilliseconds - b!.epochMilliseconds).toBe(3_600_000);
    expect(b!.offset).not.toBe(c!.offset);
  });

  it('hourly started 2 years before a one-day range', () => {
    const result = expandRecurrence(
      { start: z('2025-12-15T00:00[Europe/Berlin]'), freq: 'hourly' },
      { from: z('2027-12-15T00:00[Europe/Berlin]'), to: z('2027-12-16T00:00[Europe/Berlin]') }
    );
    expect(result).toHaveLength(24);
    expect(String(result[0])).toBe(z('2027-12-15T00:00[Europe/Berlin]').toString());
  });

  it('daily started 50 years before a one-week range', () => {
    expect(
      expand(
        { start: d('1976-12-01'), freq: 'daily' },
        { from: d('2026-12-01'), to: d('2026-12-08') }
      )
    ).toHaveLength(7);
  });

  it('period cap stops a counted rule far before the range', () => {
    expect(
      expand(
        { start: d('1900-01-01'), freq: 'daily', end: { count: 1_000_000 } },
        { from: d('1990-01-01'), to: d('1990-01-08') }
      )
    ).toEqual([]);
  });

  it('range window + count', () => {
    expect(
      expand(
        { start: d('2026-12-01'), freq: 'daily', end: { count: 10 } },
        { from: d('2026-12-05'), to: d('2026-12-08') }
      )
    ).toEqual(['2026-12-05', '2026-12-06', '2026-12-07']);
  });

  it('limit', () => {
    expect(expand({ start: d('2026-12-16'), freq: 'daily' }, dates, 5)).toHaveLength(5);
  });

  it('never matches terminates', () => {
    expect(
      expand(
        { start: d('2027-02-28'), freq: 'monthly', interval: 12, pattern: { byMonthDay: 31 } },
        { from: d('2027-01-01'), to: d('2127-01-01') }
      )
    ).toEqual(['2027-02-28']);
  });

  it('range type mismatch', () => {
    expect(() => expandRecurrence({ start: d('2026-12-16'), freq: 'daily' }, zoned)).toThrow(
      JigError
    );
  });
});

describe('expandRecurrence edge cases', () => {
  it('accepts a range in another zone', () => {
    const start = z('2026-12-16T10:00[Europe/Berlin]');
    const range = {
      from: z('2026-12-16T00:00[America/New_York]'),
      to: z('2026-12-31T00:00[America/New_York]'),
    };
    expect(expand({ start, freq: 'weekly' }, range)).toEqual([
      '2026-12-16T10:00:00+01:00[Europe/Berlin]',
      '2026-12-23T10:00:00+01:00[Europe/Berlin]',
      '2026-12-30T10:00:00+01:00[Europe/Berlin]',
    ]);
  });

  it('emits start when until is before it', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-16'),
      freq: 'daily',
      end: { until: d('2026-12-01') },
    };
    expect(expand(rule)).toEqual(['2026-12-16']);
    expect(expand(rule, { from: d('2027-01-01'), to: d('2028-01-01') })).toEqual([]);
  });

  it('throws JigError for an invalid monthly rule', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-16'),
      freq: 'monthly',
      pattern: { byMonthDay: 0 },
    };
    expect(() => expandRecurrence(rule, dates)).toThrow(JigError);
  });

  it('throws JigError for a duplicate weekday', () => {
    const rule: RecurrenceRule = { start: d('2026-12-16'), freq: 'weekly', byDay: ['mo', 'mo'] };
    expect(() => expandRecurrence(rule, dates)).toThrow(JigError);
  });
});

describe('expandRecurrence patterns', () => {
  it('expands the last weekday of the month', () => {
    expect(
      ex(
        { start: d('2026-12-31'), freq: 'monthly', pattern: { nth: -1, day: 'weekday' } },
        '2026-12-01',
        '2027-03-01'
      )
    ).toEqual(['2026-12-31', '2027-01-29', '2027-02-26']);
  });
  it('expands the first weekend day', () => {
    expect(
      ex(
        { start: d('2027-01-02'), freq: 'monthly', pattern: { nth: 1, day: 'weekendDay' } },
        '2027-01-01',
        '2027-03-01'
      )
    ).toEqual(['2027-01-02', '2027-02-06']);
  });
  it('expands the last day and skips missing month days', () => {
    expect(
      ex(
        { start: d('2026-12-31'), freq: 'monthly', pattern: { byMonthDay: -1 } },
        '2026-12-01',
        '2027-04-01'
      )
    ).toEqual(['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31']);
    expect(
      ex(
        { start: d('2026-12-31'), freq: 'monthly', pattern: { byMonthDay: 31 } },
        '2026-12-01',
        '2027-04-01'
      )
    ).toEqual(['2026-12-31', '2027-01-31', '2027-03-31']);
  });
  it('expands yearly by month and nth weekday', () => {
    expect(
      ex(
        { start: d('2027-05-09'), freq: 'yearly', month: 5, pattern: { nth: 2, day: 'su' } },
        '2027-01-01',
        '2030-01-01'
      )
    ).toEqual(['2027-05-09', '2028-05-14', '2029-05-13']);
  });
});

describe('firstMatch', () => {
  it('finds the first match on or after start', () => {
    expect(
      String(
        firstMatch({ start: d('2026-12-16'), freq: 'monthly', pattern: { nth: 1, day: 'mo' } })
      )
    ).toBe('2027-01-04');
    expect(
      String(
        firstMatch({ start: d('2026-12-16'), freq: 'monthly', pattern: { nth: 3, day: 'we' } })
      )
    ).toBe('2026-12-16');
    expect(String(firstMatch({ start: d('2026-12-16'), freq: 'weekly', byDay: ['mo'] }))).toBe(
      '2026-12-21'
    );
  });
  it('honours interval alignment', () => {
    expect(
      String(
        firstMatch({
          start: d('2026-12-16'),
          freq: 'monthly',
          interval: 2,
          pattern: { nth: 1, day: 'mo' },
        })
      )
    ).toBe('2027-02-01');
    expect(
      String(firstMatch({ start: d('2026-12-16'), freq: 'weekly', interval: 2, byDay: ['mo'] }))
    ).toBe('2026-12-28');
  });
  it("keeps a timed start's time of day", () => {
    expect(
      String(
        firstMatch({
          start: z('2026-12-16T10:00[Europe/Berlin]'),
          freq: 'monthly',
          pattern: { nth: 1, day: 'mo' },
        })
      )
    ).toBe('2027-01-04T10:00:00+01:00[Europe/Berlin]');
  });
  it('returns the start for a single event', () => {
    expect(String(firstMatch({ start: d('2026-12-16') }))).toBe('2026-12-16');
  });
  it('returns null for an invalid rule', () => {
    expect(firstMatch({ start: d('2026-12-16'), freq: 'yearly', month: 0 })).toBeNull();
  });
  it('returns null when nothing ever matches', () => {
    expect(
      firstMatch({
        start: d('2026-12-16'),
        freq: 'yearly',
        interval: 4,
        month: 2,
        pattern: { byMonthDay: 29 },
      })
    ).toBeNull();
  });
});
