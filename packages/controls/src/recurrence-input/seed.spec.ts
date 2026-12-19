import { describe, expect, it } from 'vitest';

import { applyStart, clampMonthDay, isSeeded, seedPattern, snapToPattern } from './seed';

const d = (s: string) => Temporal.PlainDate.from(s);

describe('seedPattern', () => {
  it('seeds weekly byDay from the start weekday', () => {
    expect(seedPattern('weekly', d('2026-12-16'), 'day')).toEqual({ byDay: ['we'] });
  });
  it('seeds monthly by day or by weekday', () => {
    expect(seedPattern('monthly', d('2026-12-16'), 'day')).toEqual({ pattern: { byMonthDay: 16 } });
    expect(seedPattern('monthly', d('2026-12-16'), 'nth')).toEqual({
      pattern: { nth: 3, day: 'we' },
    });
  });
  it('turns a 5th weekday into the last one', () => {
    expect(seedPattern('monthly', d('2026-12-30'), 'nth')).toEqual({
      pattern: { nth: -1, day: 'we' },
    });
  });
  it('seeds nothing for other frequencies', () => {
    expect(seedPattern('daily', d('2026-12-16'), 'day')).toEqual({});
  });
});

describe('yearly seeding', () => {
  it('seeds month and pattern', () => {
    expect(seedPattern('yearly', d('2026-12-16'), 'day')).toEqual({
      month: 12,
      pattern: { byMonthDay: 16 },
    });
    expect(seedPattern('yearly', d('2026-12-16'), 'nth')).toEqual({
      month: 12,
      pattern: { nth: 3, day: 'we' },
    });
  });
});

describe('clampMonthDay', () => {
  it('clamps to the longest month length', () => {
    expect(clampMonthDay({ byMonthDay: 31 }, 2)).toEqual({ byMonthDay: 29 });
    expect(clampMonthDay({ byMonthDay: 31 }, 4)).toEqual({ byMonthDay: 30 });
    expect(clampMonthDay({ byMonthDay: 31 }, 12)).toEqual({ byMonthDay: 31 });
    expect(clampMonthDay({ byMonthDay: -1 }, 2)).toEqual({ byMonthDay: -1 });
    expect(clampMonthDay({ nth: 1, day: 'mo' }, 2)).toEqual({ nth: 1, day: 'mo' });
  });
});

describe('isSeeded', () => {
  const anchor = d('2026-12-16');
  it('is key-order insensitive and treats omitted fields as seeded', () => {
    expect(isSeeded({ start: anchor, freq: 'monthly', pattern: { byMonthDay: 16 } }, anchor)).toBe(
      true
    );
    expect(isSeeded({ start: anchor, freq: 'monthly' }, anchor)).toBe(true);
    expect(
      isSeeded({ start: anchor, freq: 'monthly', pattern: { day: 'we', nth: 3 } }, anchor)
    ).toBe(true);
    expect(isSeeded({ start: anchor, freq: 'yearly', month: 11 }, anchor)).toBe(false);
    expect(isSeeded({ start: anchor, freq: 'weekly', byDay: ['mo'] }, anchor)).toBe(false);
    expect(isSeeded({ start: anchor, freq: 'daily' }, anchor)).toBe(true);
  });
  it('compares nth, day kinds and last-day patterns', () => {
    const fifth = d('2026-12-30');
    expect(
      isSeeded({ start: fifth, freq: 'monthly', pattern: { nth: -1, day: 'we' } }, fifth)
    ).toBe(true);
    expect(
      isSeeded({ start: anchor, freq: 'monthly', pattern: { nth: 3, day: 'weekday' } }, anchor)
    ).toBe(false);
    expect(isSeeded({ start: anchor, freq: 'monthly', pattern: { byMonthDay: -1 } }, anchor)).toBe(
      false
    );
  });
});

describe('applyStart', () => {
  it('moves an until that would fall before the new start', () => {
    const rule = {
      start: d('2026-12-16'),
      freq: 'daily',
      end: { until: d('2026-12-20') },
    } as const;
    const end = applyStart(rule, d('2027-01-10'), d('2026-12-16')).end;
    expect(end && 'until' in end && end.until.toString()).toBe('2027-02-10');
    expect(applyStart(rule, d('2026-12-18'), d('2026-12-16')).end).toBe(rule.end);
  });
  it('reseeds an unedited rule', () => {
    const rule = { start: d('2026-12-16'), freq: 'weekly', byDay: ['we'] } as const;
    const out = applyStart(rule, d('2026-12-17'), d('2026-12-16'));
    expect(out.byDay).toEqual(['th']);
    expect(out.start.toString()).toBe('2026-12-17');
  });
  it('reseeds a weekday-mode monthly pattern', () => {
    const rule = {
      start: d('2026-12-16'),
      freq: 'monthly',
      pattern: { nth: 3, day: 'we' },
    } as const;
    const out = applyStart(rule, d('2026-12-17'), d('2026-12-16'));
    expect(out.pattern).toEqual({ nth: 3, day: 'th' });
    expect(out.start.toString()).toBe('2026-12-17');
  });
  it('reseeds yearly month and pattern', () => {
    const rule = {
      start: d('2026-12-16'),
      freq: 'yearly',
      month: 12,
      pattern: { byMonthDay: 16 },
    } as const;
    const out = applyStart(rule, d('2027-03-05'), d('2026-12-16'));
    expect(out.month).toBe(3);
    expect(out.pattern).toEqual({ byMonthDay: 5 });
  });
  it('snaps an edited rule to its first match', () => {
    const rule = {
      start: d('2026-12-16'),
      freq: 'monthly',
      pattern: { nth: 1, day: 'mo' },
    } as const;
    const out = applyStart(rule, d('2027-01-20'), d('2026-12-16'));
    expect(out.start.toString()).toBe('2027-02-01');
    expect(out.pattern).toEqual({ nth: 1, day: 'mo' });
  });
  it('only sets start without a frequency', () => {
    expect(
      applyStart({ start: d('2026-12-16') }, d('2027-01-20'), d('2026-12-16')).start.toString()
    ).toBe('2027-01-20');
  });
});

describe('snapToPattern', () => {
  const anchor = d('2026-12-16');
  it('moves start to the first match', () => {
    const rule = { start: d('2026-01-01'), freq: 'weekly', byDay: ['mo', 'we'] } as const;
    expect(snapToPattern(rule, anchor).start.toString()).toBe('2026-12-16');
    expect(snapToPattern({ ...rule, byDay: ['mo'] }, anchor).start.toString()).toBe('2026-12-21');
  });
  it('keeps the anchor when nothing matches', () => {
    const rule = {
      start: d('2026-01-01'),
      freq: 'yearly',
      interval: 4,
      month: 2,
      pattern: { byMonthDay: 29 },
    } as const;
    expect(snapToPattern(rule, anchor).start.toString()).toBe('2026-12-16');
  });
});
