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
  it('skips the pattern phrase of an invalid rule', () => {
    expect(
      describeRecurrence({ start: d('2026-12-16'), freq: 'yearly', month: 0 }, tEn, 'en')
    ).toBe('Every year');
    expect(
      describeRecurrence(
        { start: d('2026-12-16'), freq: 'monthly', pattern: { byMonthDay: 0 } },
        tEn,
        'en'
      )
    ).toBe('Every month');
  });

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
      pattern: { nth: 2, day: 'tu' },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on the second Tuesday');
  });

  it('describes daily with count', () => {
    const rule: RecurrenceRule = { start: d('2026-12-14'), freq: 'daily', end: { count: 10 } };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every day, 10 times');
  });

  it('pluralizes the count', () => {
    const times = (count: number, t: typeof tEn, locale: string) =>
      describeRecurrence({ start: d('2026-12-14'), freq: 'daily', end: { count } }, t, locale);
    expect(times(1, tEn, 'en')).toBe('Every day, 1 time');
    expect(times(2, tEn, 'en')).toBe('Every day, 2 times');
    expect(times(1, translator(de), 'de')).toBe('Täglich, 1 Mal');
    expect(times(2, translator(de), 'de')).toBe('Täglich, 2 Mal');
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
      pattern: { nth: -1, day: 'fr' },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on the last Friday');
  });

  it('describes monthly with explicit byMonthDay', () => {
    const rule: RecurrenceRule = {
      start: d('2026-12-14'),
      freq: 'monthly',
      pattern: { byMonthDay: 5 },
    };
    expect(describeRecurrence(rule, tEn, 'en')).toBe('Every month on day 5');
  });

  describe('patterns', () => {
    const start = d('2026-12-16');
    const en = (rule: Omit<RecurrenceRule, 'start'>) =>
      describeRecurrence({ start, ...rule }, tEn, 'en');
    const de_ = (rule: Omit<RecurrenceRule, 'start'>) =>
      describeRecurrence({ start, ...rule }, translator(de), 'de');

    it('describes weekday, weekend day and last day in English', () => {
      expect(en({ freq: 'monthly', pattern: { nth: -1, day: 'weekday' } })).toBe(
        'Every month on the last weekday'
      );
      expect(en({ freq: 'monthly', pattern: { nth: 1, day: 'weekendDay' } })).toBe(
        'Every month on the first weekend day'
      );
      expect(en({ freq: 'monthly', pattern: { byMonthDay: -1 } })).toBe(
        'Every month on the last day'
      );
      expect(en({ freq: 'monthly', interval: 2, pattern: { byMonthDay: 31 } })).toBe(
        'Every 2 months on day 31'
      );
    });

    it('describes yearly patterns in English', () => {
      expect(en({ freq: 'yearly', month: 5, pattern: { nth: 2, day: 'su' } })).toBe(
        'Every year on the second Sunday of May'
      );
      expect(en({ freq: 'yearly', month: 5, pattern: { byMonthDay: 14 } })).toBe(
        'Every year on May 14'
      );
      expect(en({ freq: 'yearly', month: 2, pattern: { byMonthDay: -1 } })).toBe(
        'Every year on the last day of February'
      );
      expect(en({ freq: 'yearly' })).toBe('Every year on December 16');
    });

    it('describes the new patterns in German', () => {
      expect(de_({ freq: 'monthly', pattern: { nth: -1, day: 'weekday' } })).toBe(
        'Monatlich am letzten Werktag'
      );
      expect(de_({ freq: 'monthly', pattern: { nth: 1, day: 'weekendDay' } })).toBe(
        'Monatlich am ersten Wochenendtag'
      );
      expect(de_({ freq: 'monthly', pattern: { byMonthDay: -1 } })).toBe(
        'Monatlich am letzten Tag'
      );
      expect(de_({ freq: 'yearly', month: 5, pattern: { nth: 2, day: 'su' } })).toBe(
        `Jährlich am zweiten ${day('de', '2026-12-13', 'long')} im Mai`
      );
      expect(de_({ freq: 'yearly', month: 5, pattern: { byMonthDay: 14 } })).toBe(
        'Jährlich am 14. Mai'
      );
      expect(de_({ freq: 'yearly', month: 2, pattern: { byMonthDay: -1 } })).toBe(
        'Jährlich am letzten Tag im Februar'
      );
      expect(de_({ freq: 'yearly' })).toBe('Jährlich am 16. Dezember');
    });
  });
});
