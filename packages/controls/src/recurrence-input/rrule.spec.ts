import { describe, expect, it } from 'vitest';

import { JigError } from '@awdlab/jig/utils';

import { parseRRule, toRRule } from './rrule';
import type { RecurrenceDate, RecurrenceRule } from './types';

const date = Temporal.PlainDate.from('2026-12-24');
const timed = Temporal.ZonedDateTime.from('2026-12-16T10:00[Europe/Berlin]');
const daily = (extra: Partial<RecurrenceRule> = {}): RecurrenceRule => ({
  start: timed,
  freq: 'daily',
  ...extra,
});

const sameDate = (a: RecurrenceDate, b: RecurrenceDate) =>
  a instanceof Temporal.PlainDate
    ? b instanceof Temporal.PlainDate && a.equals(b)
    : !(b instanceof Temporal.PlainDate) && a.equals(b);

const cases: [string, RecurrenceRule, string][] = [
  ['single all-day', { start: date }, 'DTSTART;VALUE=DATE:20261224'],
  [
    'weekly timed',
    { start: timed, freq: 'weekly', interval: 2, byDay: ['mo', 'we'] },
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE',
  ],
  ['interval 1 omitted', daily(), 'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=DAILY'],
  [
    'monthly nth',
    { start: timed, freq: 'monthly', monthly: { weekday: 'tu', nth: 2 } },
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=MONTHLY;BYDAY=2TU',
  ],
  [
    'monthly last',
    { start: timed, freq: 'monthly', monthly: { weekday: 'fr', nth: -1 } },
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=MONTHLY;BYDAY=-1FR',
  ],
  [
    'until all-day',
    { start: date, freq: 'daily', end: { until: Temporal.PlainDate.from('2027-03-01') } },
    'DTSTART;VALUE=DATE:20261224\nRRULE:FREQ=DAILY;UNTIL=20270301',
  ],
  [
    'until timed',
    daily({ end: { until: Temporal.ZonedDateTime.from('2027-03-01T10:00[Europe/Berlin]') } }),
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=DAILY;UNTIL=20270301T090000Z',
  ],
  [
    'count',
    daily({ end: { count: 10 } }),
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=DAILY;COUNT=10',
  ],
  [
    'wkst su',
    daily({ weekStart: 'su' }),
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=DAILY;WKST=SU',
  ],
  [
    'monthly by month day',
    { start: timed, freq: 'monthly', monthly: { byMonthDay: 5 } },
    'DTSTART;TZID=Europe/Berlin:20261216T100000\nRRULE:FREQ=MONTHLY;BYMONTHDAY=5',
  ],
];

describe('toRRule', () => {
  it.each(cases)('%s', (_name, rule, text) => expect(toRRule(rule)).toBe(text));

  it('emits no WKST for monday', () =>
    expect(toRRule(daily({ weekStart: 'mo' }))).not.toContain('WKST'));

  it('throws on an invalid rule', () =>
    expect(() => toRRule({ start: date, interval: 2 })).toThrow(JigError));
});

describe('parseRRule', () => {
  it.each(cases)('round-trips %s', (_name, rule, text) => {
    const result = parseRRule(text);
    if (!result.ok) throw new Error('not ok');
    const { start, end, ...rest } = result.rule;
    const { start: s0, end: e0, ...rest0 } = rule;
    expect(rest).toEqual(rest0);
    expect(sameDate(start, s0)).toBe(true);
    expect(end && Object.keys(end)).toEqual(e0 && Object.keys(e0));
    if (end && e0 && 'until' in end && 'until' in e0)
      expect(sameDate(end.until, e0.until)).toBe(true);
    else expect(end).toEqual(e0);
  });

  it('reads the BYSETPOS form', () => {
    const result = parseRRule('RRULE:FREQ=MONTHLY;BYDAY=TU;BYSETPOS=2', { start: timed });
    expect(result).toMatchObject({
      ok: true,
      rule: { freq: 'monthly', monthly: { weekday: 'tu', nth: 2 } },
    });
  });

  it('reads a UTC start', () => {
    const result = parseRRule('DTSTART:20261224T090000Z');
    expect(result.ok && (result.rule.start as Temporal.ZonedDateTime).timeZoneId).toBe('UTC');
  });

  it('resolves a Windows TZID only with a resolver', () => {
    const text = 'DTSTART;TZID=W. Europe Standard Time:20261224T090000';
    const ok = parseRRule(text, { resolveTimeZone: () => 'Europe/Berlin' });
    expect(ok.ok && (ok.rule.start as Temporal.ZonedDateTime).timeZoneId).toBe('Europe/Berlin');
    expect(parseRRule(text)).toEqual({
      ok: false,
      unsupported: ['DTSTART;TZID=W. Europe Standard Time'],
    });
  });

  it('rejects a floating start', () =>
    expect(parseRRule('DTSTART:20261224T090000')).toEqual({
      ok: false,
      unsupported: ['DTSTART (floating)'],
    }));

  it('reduces a timed UNTIL to a date for an all-day start', () => {
    const result = parseRRule(
      'DTSTART;VALUE=DATE:20261224\nRRULE:FREQ=DAILY;UNTIL=20261231T230000Z'
    );
    if (!result.ok || !result.rule.end || !('until' in result.rule.end)) throw new Error('bad');
    expect(result.rule.end.until).toBeInstanceOf(Temporal.PlainDate);
    expect(result.rule.end.until.toString()).toBe('2026-12-31');
  });

  it('lists every unsupported part', () =>
    expect(parseRRule('RRULE:FREQ=DAILY;BYHOUR=9;BYWEEKNO=3', { start: timed })).toEqual({
      ok: false,
      unsupported: ['BYHOUR', 'BYWEEKNO'],
    }));

  it('rejects multiple BYMONTHDAY', () =>
    expect(parseRRule('RRULE:FREQ=MONTHLY;BYMONTHDAY=1,15', { start: timed })).toEqual({
      ok: false,
      unsupported: ['BYMONTHDAY'],
    }));

  it('throws on malformed text', () => {
    expect(() => parseRRule('RRULE:FREQ=', { start: timed })).toThrow(JigError);
  });

  it('throws without any start', () =>
    expect(() => parseRRule('RRULE:FREQ=DAILY')).toThrow(JigError));

  it('omits WKST=MO and INTERVAL=1 from the parsed rule', () => {
    const result = parseRRule('RRULE:FREQ=DAILY;INTERVAL=1;WKST=MO', { start: timed });
    expect(result.ok && result.rule).toEqual({ start: timed, freq: 'daily' });
  });

  it('reports extra lines such as EXDATE', () =>
    expect(parseRRule('RRULE:FREQ=DAILY\nEXDATE:20261225T090000Z', { start: timed })).toEqual({
      ok: false,
      unsupported: ['EXDATE'],
    }));

  it('reports repeated DTSTART and RRULE lines', () =>
    expect(
      parseRRule(
        'DTSTART;VALUE=DATE:20261224\nDTSTART;VALUE=DATE:20261225\nRRULE:FREQ=DAILY\nRRULE:FREQ=WEEKLY'
      )
    ).toEqual({ ok: false, unsupported: ['DTSTART (multiple)', 'RRULE (multiple)'] }));

  it('reports repeated parts within one RRULE', () =>
    expect(parseRRule('RRULE:FREQ=DAILY;FREQ=WEEKLY', { start: timed })).toEqual({
      ok: false,
      unsupported: ['FREQ (multiple)'],
    }));

  it('reports two-digit BYDAY ordinals as unsupported', () =>
    expect(parseRRule('RRULE:FREQ=MONTHLY;BYDAY=10MO', { start: timed })).toEqual({
      ok: false,
      unsupported: ['BYDAY'],
    }));

  it('throws on an out-of-range date instead of clamping', () => {
    expect(() => parseRRule('DTSTART;VALUE=DATE:20261340')).toThrow(JigError);
    expect(() => parseRRule('RRULE:FREQ=DAILY;UNTIL=20261399', { start: timed })).toThrow(JigError);
  });

  it('reports an unusable resolved time zone', () =>
    expect(
      parseRRule('DTSTART;TZID=Nope:20261224T090000', { resolveTimeZone: () => 'Also/Nope' })
    ).toEqual({ ok: false, unsupported: ['DTSTART;TZID=Nope'] }));

  it('reports hourly on a date-only start instead of throwing', () =>
    expect(parseRRule('DTSTART;VALUE=DATE:20261224\nRRULE:FREQ=HOURLY')).toEqual({
      ok: false,
      unsupported: ['FREQ=HOURLY (date-only DTSTART)'],
    }));

  it('still lists RRULE parts when DTSTART is unsupported', () =>
    expect(parseRRule('DTSTART:20261224T090000\nRRULE:FREQ=DAILY;BYHOUR=9')).toEqual({
      ok: false,
      unsupported: ['DTSTART (floating)', 'BYHOUR'],
    }));
});

describe('parseRRule input handling', () => {
  it('unfolds RFC continuation lines', () =>
    expect(
      parseRRule('DTSTART;VALUE=DATE:2026\r\n 1224\r\nRRULE:FREQ=WEEKLY;BY\r\n\tDAY=MO')
    ).toEqual({
      ok: true,
      rule: { start: date, freq: 'weekly', byDay: ['mo'] },
    }));

  it('reports duplicate weekdays', () =>
    expect(parseRRule('DTSTART;VALUE=DATE:20261224\nRRULE:FREQ=WEEKLY;BYDAY=MO,MO')).toEqual({
      ok: false,
      unsupported: ['BYDAY (duplicate)'],
    }));

  it('reports BYSETPOS without throwing when a start is given', () =>
    expect(parseRRule('DTSTART;VALUE=DATE:20261224\nRRULE:FREQ=DAILY;BYSETPOS=1')).toEqual({
      ok: false,
      unsupported: ['BYSETPOS'],
    }));
});
