import { describe, expect, it } from 'vitest';

import { reseedOnStartChange, seedPattern } from './seed';

const d = (s: string) => Temporal.PlainDate.from(s);

describe('seedPattern', () => {
  it('seeds weekly byDay from the start weekday', () => {
    expect(seedPattern('weekly', d('2026-12-16'), 'day')).toEqual({ byDay: ['we'] });
  });
  it('seeds monthly by day or by weekday', () => {
    expect(seedPattern('monthly', d('2026-12-16'), 'day')).toEqual({ monthly: { byMonthDay: 16 } });
    expect(seedPattern('monthly', d('2026-12-16'), 'weekday')).toEqual({
      monthly: { weekday: 'we', nth: 3 },
    });
  });
  it('turns a 5th weekday into the last one', () => {
    expect(seedPattern('monthly', d('2026-12-30'), 'weekday')).toEqual({
      monthly: { weekday: 'we', nth: -1 },
    });
  });
  it('seeds nothing for other frequencies', () => {
    expect(seedPattern('daily', d('2026-12-16'), 'day')).toEqual({});
  });
});

describe('reseedOnStartChange', () => {
  it('follows the start while the pattern is still seeded', () => {
    const rule = { start: d('2026-12-17'), freq: 'weekly', byDay: ['we'] } as const;
    expect(reseedOnStartChange(rule, d('2026-12-16')).byDay).toEqual(['th']);
  });
  it('keeps a user-edited weekly pattern', () => {
    const rule = { start: d('2026-12-17'), freq: 'weekly', byDay: ['mo', 'we'] } as const;
    expect(reseedOnStartChange(rule, d('2026-12-16'))).toEqual(rule);
  });
  it('keeps a user-edited monthly pattern', () => {
    const rule = { start: d('2026-12-17'), freq: 'monthly', monthly: { byMonthDay: 20 } } as const;
    expect(reseedOnStartChange(rule, d('2026-12-16'))).toEqual(rule);
  });
  it('reseeds a weekday-mode monthly pattern', () => {
    const rule = {
      start: d('2026-12-17'),
      freq: 'monthly',
      monthly: { weekday: 'we', nth: 3 },
    } as const;
    expect(reseedOnStartChange(rule, d('2026-12-16')).monthly).toEqual({ weekday: 'th', nth: 3 });
  });
});
