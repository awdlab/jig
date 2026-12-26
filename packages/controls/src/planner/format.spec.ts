import { describe, expect, it } from 'vitest';

import {
  formatDayParts,
  formatHour,
  formatRangeTitle,
  formatSpanDays,
  formatSpanTime,
  formatTime,
} from './format';

const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(`${s}[UTC]`);

describe('formatSpanDays', () => {
  it('names one day for an all-day item of one day', () => {
    expect(
      formatSpanDays({ allDay: true, start: d('2026-12-15'), end: d('2026-12-16') }, 'en-US', 'UTC')
    ).toBe('Tuesday, December 15');
  });

  it('names a range of days with an inclusive last day', () => {
    expect(
      formatSpanDays({ allDay: true, start: d('2026-12-15'), end: d('2026-12-17') }, 'en-US', 'UTC')
    ).toBe('Tuesday, December 15 – Wednesday, December 16');
  });

  it('does not count a timed end at midnight as another day', () => {
    expect(
      formatSpanDays(
        { allDay: false, start: z('2026-12-15T20:00'), end: z('2026-12-16T00:00') },
        'en-US',
        'UTC'
      )
    ).toBe('Tuesday, December 15');
  });

  it('uses the view time zone for points', () => {
    expect(formatSpanDays({ point: z('2026-12-15T23:30') }, 'en-US', 'Europe/Berlin')).toBe(
      'Wednesday, December 16'
    );
  });
});

describe('formatRangeTitle', () => {
  it('formats each view', () => {
    const anchor = d('2026-12-15');
    expect(formatRangeTitle('month', anchor, anchor, anchor, 'en-US')).toBe('December 2026');
    expect(formatRangeTitle('year', anchor, anchor, anchor, 'en-US')).toBe('2026');
    expect(formatRangeTitle('week', anchor, d('2026-12-14'), d('2026-12-21'), 'en-US')).toMatch(
      /^Dec 14\s*–\s*20, 2026$/
    );
    expect(formatRangeTitle('agenda', anchor, anchor, d('2027-01-14'), 'en-US')).toMatch(
      /^Dec 15, 2026\s*–\s*Jan 13, 2027$/
    );
  });
});

describe('day parts', () => {
  it('follow the order of the locale and keep the dot with the number', () => {
    const day = Temporal.PlainDate.from('2026-12-24');
    expect(formatDayParts(day, 'en-US')).toEqual({ before: 'Thu, Dec', day: '24', after: '' });
    expect(formatDayParts(day, 'en-GB')).toEqual({ before: 'Thu', day: '24', after: 'Dec' });
    expect(formatDayParts(day, 'de')).toEqual({ before: 'Do.,', day: '24.', after: 'Dez.' });
  });
});

describe('time format', () => {
  it('keeps the locale style by default', () => {
    expect(formatHour(8, 'en-GB')).toBe('8:00');
    expect(formatHour(8, 'en-US')).toBe('8 AM');
    expect(formatTime(z('2026-12-15T09:05'), 'en-GB', 'UTC')).toBe('9:05');
  });

  it('pads the hour with { hour: "2-digit" }', () => {
    expect(formatHour(8, 'en-GB', { hour: '2-digit' })).toBe('08:00');
    expect(formatTime(z('2026-12-15T09:05'), 'en-GB', 'UTC', { hour: '2-digit' })).toBe('09:05');
    expect(
      formatSpanTime(
        { allDay: false, start: z('2026-12-15T09:00'), end: z('2026-12-15T10:30') },
        'en-GB',
        'UTC',
        { hour: '2-digit' }
      )
    ).toBe('09:00 – 10:30');
  });

  it('switches to a 24-hour clock with hourCycle', () => {
    expect(formatHour(15, 'en-US', { hourCycle: 'h23' })).toBe('15:00');
    expect(formatTime(z('2026-12-15T15:30'), 'en-US', 'UTC', { hourCycle: 'h23' })).toBe('15:30');
  });
});
