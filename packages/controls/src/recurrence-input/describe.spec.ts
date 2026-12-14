import { describe, expect, it } from 'vitest';

import { de } from '../i18n/translations/de';
import { en } from '../i18n/translations/en';
import { describeRecurrence } from './describe';
import type { RecurrenceRule } from './types';

const d = (s: string) => Temporal.PlainDate.from(s);
const translator =
  (root: Record<string, unknown>) => (key: string, params?: Record<string, string | number>) => {
    let node: unknown = (root as { recurrenceInput: unknown }).recurrenceInput;
    for (const part of key.split('_')) node = (node as Record<string, unknown>)[part];
    return String(node).replace(/\{\{ (\w+) \}\}/g, (_, k: string) => String(params?.[k]));
  };
const tEn = translator(en);
const day = (locale: string, iso: string, weekday: 'short' | 'long') =>
  d(iso).toLocaleString(locale, { weekday });

describe('describeRecurrence', () => {
  it('describes a single date', () => {
    expect(describeRecurrence({ start: d('2026-12-14') }, tEn, 'en')).toBe('Does not repeat');
  });

  it('describes weekly with days and until', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'weekly',
      interval: 2,
      byDay: ['mo', 'we'],
      end: { until: d('2027-03-01') },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe(
      'Every 2 weeks on Mon, Wed, until Mar 1, 2027'
    );
  });

  it('describes monthly nth weekday', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-08'),
      freq: 'monthly',
      monthly: { weekday: 'tu', nth: 2 },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on the second Tuesday');
  });

  it('describes daily with count', () => {
    const rule: RecurrenceRule = { start: d('2026-12-14'), freq: 'daily', end: { count: 10 } };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every day, 10 times');
  });

  it('describes monthly by day and weekly default day', () => {
    expect(describeRecurrence({ start: d('2026-12-14'), freq: 'monthly' }, tEn, 'en')).toBe(
      'Every month on day 14'
    );
    expect(describeRecurrence({ start: d('2026-12-14'), freq: 'weekly' }, tEn, 'en')).toBe(
      'Every week on Mon'
    );
  });

  it('describes in German', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'weekly',
      interval: 2,
      byDay: ['mo', 'we'],
    };
    const mo = day('de', '2026-12-14', 'short');
    const we = day('de', '2026-12-16', 'short');
    expect(describeRecurrence(rule, translator(de), 'de')).toBe(`Alle 2 Wochen am ${mo}, ${we}`);
  });

  it('orders weekly days from weekStart', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'weekly',
      byDay: ['mo', 'su'],
      weekStart: 'su',
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every week on Sun, Mon');
  });

  it('describes the last weekday of a month', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'monthly',
      monthly: { weekday: 'fr', nth: -1 },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on the last Friday');
  });

  it('describes monthly with explicit byMonthDay', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'monthly',
      monthly: { byMonthDay: 5 },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on day 5');
  });
});
