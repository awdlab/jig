import { describe, expect, it } from 'vitest';

import {
  atMinute,
  durationMinutes,
  inZoneOf,
  minuteOfDay,
  pageAnchor,
  pageIndex,
  shiftSpanDays,
  spanDays,
  spansEqual,
  startOfWeek,
  stepAnchor,
  temporalEquals,
  timeMinutes,
  viewRange,
  wallClock,
} from './temporal';

const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(s);
const range = (r: { start: Temporal.PlainDate; end: Temporal.PlainDate }) => [
  String(r.start),
  String(r.end),
];

describe('timeMinutes', () => {
  it('reads wall-clock strings and PlainTime', () => {
    expect(timeMinutes('07:30')).toBe(450);
    expect(timeMinutes(Temporal.PlainTime.from('13:05'))).toBe(785);
  });

  it('accepts 24:00 as the end of the day', () => {
    expect(timeMinutes('24:00')).toBe(1440);
    expect(timeMinutes('24')).toBe(1440);
  });
});

describe('durationMinutes', () => {
  it('reads ISO strings and never returns less than one minute', () => {
    expect(durationMinutes('PT30M')).toBe(30);
    expect(durationMinutes('PT1H')).toBe(60);
    expect(durationMinutes('PT0S')).toBe(1);
  });
});

describe('startOfWeek and viewRange', () => {
  it('honours the first day of the week', () => {
    expect(String(startOfWeek(d('2026-12-17'), 1))).toBe('2026-12-14');
    expect(String(startOfWeek(d('2026-12-17'), 7))).toBe('2026-12-13');
    expect(String(startOfWeek(d('2026-12-13'), 1))).toBe('2026-12-07');
  });

  it('covers whole weeks around a month', () => {
    expect(range(viewRange('month', d('2026-12-15'), 1))).toEqual(['2026-11-30', '2027-01-04']);
    expect(range(viewRange('week', d('2026-12-15'), 1))).toEqual(['2026-12-14', '2026-12-21']);
    expect(range(viewRange('day', d('2026-12-15'), 1))).toEqual(['2026-12-15', '2026-12-16']);
    expect(range(viewRange('year', d('2026-12-15'), 1))).toEqual(['2026-01-01', '2027-01-01']);
    expect(range(viewRange('agenda', d('2026-12-15'), 1))).toEqual(['2026-12-15', '2027-01-14']);
    expect(range(viewRange('agenda', d('2026-12-15'), 1, 7))).toEqual(['2026-12-15', '2026-12-22']);
    expect(range(viewRange('agenda', d('2026-12-15'), 1, 0))).toEqual(['2026-12-15', '2026-12-16']);
  });

  it('steps by one view', () => {
    expect(String(stepAnchor('week', d('2026-12-15'), 1))).toBe('2026-12-22');
    expect(String(stepAnchor('month', d('2027-01-31'), 1))).toBe('2027-02-28');
    expect(String(stepAnchor('year', d('2026-12-15'), -1))).toBe('2025-12-15');
    expect(String(stepAnchor('agenda', d('2026-12-15'), 1, 7))).toBe('2026-12-22');
  });
});

describe('minuteOfDay and atMinute', () => {
  it('clamps instants outside the day', () => {
    const day = d('2026-12-15');
    expect(minuteOfDay(z('2026-12-15T09:30[UTC]'), day, 'UTC')).toBe(570);
    expect(minuteOfDay(z('2026-12-14T23:00[UTC]'), day, 'UTC')).toBe(0);
    expect(minuteOfDay(z('2026-12-16T01:00[UTC]'), day, 'UTC')).toBe(1440);
  });

  it('converts to the view time zone', () => {
    expect(minuteOfDay(z('2026-12-15T09:00[UTC]'), d('2026-12-15'), 'Europe/Berlin')).toBe(600);
  });

  it('turns minute 1440 into the next midnight', () => {
    expect(String(atMinute(d('2026-12-15'), 1440, 'UTC'))).toBe('2026-12-16T00:00:00+00:00[UTC]');
  });

  it('moves times in a DST gap forward', () => {
    expect(atMinute(d('2026-03-29'), 150, 'Europe/Berlin').hour).toBe(3);
  });
});

describe('wallClock', () => {
  it('adds wall-clock minutes across a DST change', () => {
    const value = wallClock(d('2026-10-25'), 10 * 60, 'Europe/Berlin');
    expect(value.hour).toBe(10);
    expect(value.offset).toBe('+01:00');
  });

  it('turns the skipped minutes of a DST gap into the moment of the change', () => {
    const times = [90, 120, 150, 180, 210].map(minute =>
      wallClock(d('2027-03-28'), minute, 'Europe/Berlin').toPlainTime().toString()
    );
    expect(times).toEqual(['01:30:00', '03:00:00', '03:00:00', '03:00:00', '03:30:00']);
  });

  it('runs past midnight in both directions', () => {
    expect(String(wallClock(d('2026-12-15'), 1500, 'UTC').toPlainDate())).toBe('2026-12-16');
    expect(String(wallClock(d('2026-12-15'), -60, 'UTC').toPlainDateTime())).toBe(
      '2026-12-14T23:00:00'
    );
  });
});

describe('spanDays', () => {
  it('does not count an end at midnight as touching the next day', () => {
    const span = {
      allDay: false as const,
      start: z('2026-12-15T22:00[UTC]'),
      end: z('2026-12-16T00:00[UTC]'),
    };
    expect(range(spanDays(span, 'UTC'))).toEqual(['2026-12-15', '2026-12-16']);
  });

  it('spans the days an overnight item touches', () => {
    const span = {
      allDay: false as const,
      start: z('2026-12-15T22:00[UTC]'),
      end: z('2026-12-16T02:00[UTC]'),
    };
    expect(range(spanDays(span, 'UTC'))).toEqual(['2026-12-15', '2026-12-17']);
  });

  it('counts all-day spans in whole days', () => {
    const span = { allDay: true as const, start: d('2026-12-15'), end: d('2026-12-17') };
    expect(range(spanDays(span, 'UTC'))).toEqual(['2026-12-15', '2026-12-17']);
  });

  it('puts a point on its local day', () => {
    expect(range(spanDays({ point: z('2026-12-15T23:30[UTC]') }, 'Europe/Berlin'))).toEqual([
      '2026-12-16',
      '2026-12-17',
    ]);
  });
});

describe('shiftSpanDays', () => {
  it('keeps the span type', () => {
    const shifted = shiftSpanDays({ point: z('2026-12-15T10:00[UTC]') }, 2);
    expect('point' in shifted && String(shifted.point)).toBe('2026-12-17T10:00:00+00:00[UTC]');
    const allDay = shiftSpanDays(
      { allDay: true, start: d('2026-12-15'), end: d('2026-12-16') },
      -1
    );
    expect(allDay.allDay && String(allDay.start)).toBe('2026-12-14');
  });
});

describe('temporalEquals', () => {
  it('compares values of different Temporal types without throwing', () => {
    expect(temporalEquals(d('2026-12-15'), d('2026-12-15'))).toBe(true);
    expect(
      temporalEquals<Temporal.PlainDate | Temporal.ZonedDateTime>(
        d('2026-12-15'),
        z('2026-12-15T00:00[UTC]')
      )
    ).toBe(false);
    expect(temporalEquals(undefined, undefined)).toBe(true);
  });
});

describe('spansEqual', () => {
  it('compares zoned times by instant, not by zone', () => {
    const utc = z('2026-12-15T09:00[UTC]');
    const berlin = utc.withTimeZone('Europe/Berlin');
    expect(spansEqual({ point: utc }, { point: berlin })).toBe(true);
    expect(
      spansEqual(
        { allDay: false, start: utc, end: utc.add({ hours: 1 }) },
        { allDay: false, start: berlin, end: berlin.add({ hours: 1 }) }
      )
    ).toBe(true);
    expect(spansEqual({ point: utc }, { point: berlin.add({ minutes: 1 }) })).toBe(false);
  });
});

describe('inZoneOf', () => {
  it('moves an edited span into the zone of the original item', () => {
    const original = { point: z('2026-12-15T09:00[UTC]') };
    const edited = inZoneOf({ point: z('2026-12-15T11:00[Europe/Berlin]') }, original);
    expect(String(edited.point)).toBe('2026-12-15T10:00:00+00:00[UTC]');
  });

  it('leaves the span alone when the original is all-day', () => {
    const edited = { point: z('2026-12-15T11:00[Europe/Berlin]') };
    const original = { allDay: true as const, start: d('2026-12-15'), end: d('2026-12-16') };
    expect(inZoneOf(edited, original)).toBe(edited);
  });
});

describe('pageIndex and pageAnchor', () => {
  const agenda = { origin: d('2026-12-15'), days: 30 };
  const views = ['day', 'week', 'month', 'year', 'agenda'] as const;

  it.each(views)('%s: one step is one page, and the page covers the same range', view => {
    for (const firstDay of [1, 6, 7]) {
      for (const date of ['0001-01-01', '1969-12-31', '2024-02-29', '2026-12-15', '2027-01-03']) {
        // The agenda only counts whole pages from its origin.
        const anchor = view === 'agenda' ? agenda.origin.add({ days: d(date).day * 30 }) : d(date);
        const index = pageIndex(view, anchor, firstDay, agenda);
        const shown = pageAnchor(view, index, firstDay, agenda);
        expect(range(viewRange(view, shown, firstDay))).toEqual(
          range(viewRange(view, anchor, firstDay))
        );
        for (const direction of [1, -1] as const) {
          const next = stepAnchor(view, anchor, direction);
          expect(pageIndex(view, next, firstDay, agenda)).toBe(index + direction);
        }
      }
    }
  });
});
