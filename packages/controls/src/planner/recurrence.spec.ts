import { describe, expect, it, vi } from 'vitest';

import { applyPlannerEdit } from './item-types';
import { isPlannerOccurrence, withRecurrence } from './recurrence';
import type { PlannerEvent, PlannerItem, PlannerRangeContext, PlannerTime } from './types';
import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

const TZ = 'Europe/Berlin';
const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(`${s}[${TZ}]`);
const context = (start: string, end: string): PlannerRangeContext => ({
  view: 'week',
  start: d(start),
  end: d(end),
  timeZone: TZ,
  calendars: [],
});

type Expanded = PlannerItem & {
  start?: PlannerTime;
  end?: PlannerTime;
  due?: PlannerTime;
  occurrenceOf?: string;
};
type Series = PlannerItem & { rule?: RecurrenceRule; skip?: Temporal.PlainDate[] };
const feature = withRecurrence({
  ruleOf: item => (item as Series).rule,
  excluded: item => (item as Series).skip ?? [],
});
const expand = (items: Series[], start: string, end: string) =>
  feature.transformItems!(items, context(start, end)) as Expanded[];
const show = (items: Expanded[]) =>
  items.map(item => ({
    start: item.start?.toString(),
    end: item.end?.toString(),
    due: item.due?.toString(),
  }));

const event = (start: PlannerEvent['start'], end: PlannerEvent['end'], rule?: RecurrenceRule) =>
  ({ id: 'e', type: 'event', calendarId: 'me', start, end, rule }) as Series;

describe('withRecurrence', () => {
  it('has the recurrence id', () => {
    expect(feature.id).toBe('recurrence');
  });

  it('passes items without a rule through', () => {
    const item = event(z('2026-12-14T09:00'), z('2026-12-14T10:00'));
    expect(expand([item], '2026-12-14', '2026-12-21')[0]).toBe(item);
  });

  it('passes an item whose rule has no freq through unchanged', () => {
    const start = z('2026-12-14T09:00');
    const item = event(start, z('2026-12-14T10:00'), { start });
    const [result] = expand([item], '2026-12-14', '2026-12-21');
    expect(result).toBe(item);
    expect(result).not.toHaveProperty('occurrenceOf');
  });

  it('isPlannerOccurrence tells copies from masters', () => {
    const start = d('2026-12-14');
    const master = event(start, undefined, { start, freq: 'daily' });
    const [copy] = expand([master], '2026-12-14', '2026-12-15');
    expect(isPlannerOccurrence(master)).toBe(false);
    expect(isPlannerOccurrence(copy!)).toBe(true);
  });

  it('weekly event expands inside the range only', () => {
    const start = z('2026-12-07T09:00');
    const items = expand(
      [event(start, z('2026-12-07T10:00'), { start, freq: 'weekly' })],
      '2026-12-14',
      '2026-12-28'
    );
    expect(show(items)).toEqual([
      {
        start: '2026-12-14T09:00:00+01:00[Europe/Berlin]',
        end: '2026-12-14T10:00:00+01:00[Europe/Berlin]',
        due: undefined,
      },
      {
        start: '2026-12-21T09:00:00+01:00[Europe/Berlin]',
        end: '2026-12-21T10:00:00+01:00[Europe/Berlin]',
        due: undefined,
      },
    ]);
    expect(items[0]).toMatchObject({ occurrenceOf: 'e', calendarId: 'me', type: 'event' });
  });

  it('all-day daily item keeps its dates over the DST change (Europe/Berlin, 2027-03-28)', () => {
    const start = d('2027-03-27');
    const items = expand(
      [event(start, undefined, { start, freq: 'daily' })],
      '2027-03-27',
      '2027-03-30'
    );
    expect(items.map(item => String(item.start))).toEqual([
      '2027-03-27',
      '2027-03-28',
      '2027-03-29',
    ]);
    expect(items.every(item => item.end === undefined)).toBe(true);
  });

  it('timed weekly 09:00 stays 09:00 wall clock over DST', () => {
    const start = z('2027-03-22T09:00');
    const items = expand(
      [event(start, z('2027-03-22T10:00'), { start, freq: 'weekly' })],
      '2027-03-22',
      '2027-04-05'
    );
    expect(show(items)).toEqual([
      {
        start: '2027-03-22T09:00:00+01:00[Europe/Berlin]',
        end: '2027-03-22T10:00:00+01:00[Europe/Berlin]',
        due: undefined,
      },
      {
        start: '2027-03-29T09:00:00+02:00[Europe/Berlin]',
        end: '2027-03-29T10:00:00+02:00[Europe/Berlin]',
        due: undefined,
      },
    ]);
  });

  it('multi-day event keeps its duration', () => {
    const start = d('2026-12-01');
    const items = expand(
      [event(start, d('2026-12-04'), { start, freq: 'weekly' })],
      '2026-12-09',
      '2026-12-16'
    );
    expect(show(items)).toEqual([
      { start: '2026-12-08', end: '2026-12-11', due: undefined },
      { start: '2026-12-15', end: '2026-12-18', due: undefined },
    ]);
  });

  it('task due shifts per occurrence', () => {
    const due = z('2026-12-15T17:00');
    const task = {
      id: 't',
      type: 'task',
      calendarId: 'me',
      due,
      start: z('2026-12-15T15:00'),
      rule: { start: due, freq: 'weekly' },
    } as Series;
    expect(show(expand([task], '2026-12-14', '2026-12-28'))).toEqual([
      {
        start: '2026-12-15T15:00:00+01:00[Europe/Berlin]',
        end: undefined,
        due: '2026-12-15T17:00:00+01:00[Europe/Berlin]',
      },
      {
        start: '2026-12-22T15:00:00+01:00[Europe/Berlin]',
        end: undefined,
        due: '2026-12-22T17:00:00+01:00[Europe/Berlin]',
      },
    ]);
  });

  it('excluded occurrence is dropped', () => {
    const start = d('2026-12-14');
    const item = { ...event(start, undefined, { start, freq: 'daily' }), skip: [d('2026-12-15')] };
    expect(expand([item], '2026-12-14', '2026-12-17').map(i => String(i.start))).toEqual([
      '2026-12-14',
      '2026-12-16',
    ]);
  });

  it('excludes a timed occurrence by its start or its date', () => {
    const start = z('2026-12-14T09:00');
    const rule: RecurrenceRule = { start, freq: 'daily' };
    const feature = withRecurrence({
      ruleOf: () => rule,
      excluded: () => [z('2026-12-15T09:00'), d('2026-12-16')],
    });
    const items = feature.transformItems!(
      [event(start, undefined, rule)],
      context('2026-12-14', '2026-12-18')
    );
    expect(
      items.map(i => ((i as PlannerEvent).start as Temporal.ZonedDateTime).toPlainDate().toString())
    ).toEqual(['2026-12-14', '2026-12-17']);
  });

  it('invalid rule renders the master once and does not throw', () => {
    const start = d('2026-12-14');
    const item = event(start, undefined, { start, freq: 'daily', interval: 0 });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(expand([item], '2026-12-14', '2026-12-21')).toEqual([item]);
    expect(warn).not.toHaveBeenCalled();
    const throwing = withRecurrence({
      ruleOf: () => {
        throw new Error('bad RRULE');
      },
    });
    expect(throwing.transformItems!([item], context('2026-12-14', '2026-12-21'))).toEqual([item]);
    expect(throwing.transformItems!([item], context('2026-12-21', '2026-12-28'))).toEqual([item]);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('emits a task anchored on due whose start reaches into the range', () => {
    const due = d('2026-12-08');
    const task = {
      id: 't',
      type: 'task',
      calendarId: 'me',
      due,
      start: d('2026-12-05'),
      rule: { start: due, freq: 'weekly' },
    } as Series;
    expect(show(expand([task], '2026-12-14', '2026-12-21'))).toEqual([
      { start: '2026-12-12', end: undefined, due: '2026-12-15' },
      { start: '2026-12-19', end: undefined, due: '2026-12-22' },
    ]);
  });

  it('emits an occurrence that starts before the range and ends inside it', () => {
    const start = z('2026-12-11T20:00');
    const items = expand(
      [event(start, z('2026-12-14T08:00'), { start, freq: 'weekly' })],
      '2026-12-14',
      '2026-12-21'
    );
    expect(show(items)).toEqual([
      {
        start: '2026-12-11T20:00:00+01:00[Europe/Berlin]',
        end: '2026-12-14T08:00:00+01:00[Europe/Berlin]',
        due: undefined,
      },
      {
        start: '2026-12-18T20:00:00+01:00[Europe/Berlin]',
        end: '2026-12-21T08:00:00+01:00[Europe/Berlin]',
        due: undefined,
      },
    ]);
  });

  it('resolves a daily 02:30 in the DST gap forward and keeps the duration', () => {
    const start = z('2027-03-27T02:30');
    const items = expand(
      [event(start, z('2027-03-27T03:30'), { start, freq: 'daily' })],
      '2027-03-27',
      '2027-03-30'
    );
    expect(show(items)).toEqual([
      {
        start: '2027-03-27T02:30:00+01:00[Europe/Berlin]',
        end: '2027-03-27T03:30:00+01:00[Europe/Berlin]',
        due: undefined,
      },
      {
        start: '2027-03-28T03:30:00+02:00[Europe/Berlin]',
        end: '2027-03-28T04:30:00+02:00[Europe/Berlin]',
        due: undefined,
      },
      {
        start: '2027-03-29T02:30:00+02:00[Europe/Berlin]',
        end: '2027-03-29T03:30:00+02:00[Europe/Berlin]',
        due: undefined,
      },
    ]);
  });

  it('keeps the repeated 02:00 hour of the fall-back as two distinct occurrences', () => {
    const start = z('2027-10-31T00:00');
    const items = expand(
      [event(start, z('2027-10-31T00:30'), { start, freq: 'hourly', end: { count: 5 } })],
      '2027-10-31',
      '2027-11-01'
    );
    expect(show(items)).toEqual(
      [
        ['00:00:00+02:00', '00:30:00+02:00'],
        ['01:00:00+02:00', '01:30:00+02:00'],
        ['02:00:00+02:00', '02:30:00+02:00'],
        ['02:00:00+01:00', '02:30:00+01:00'],
        ['03:00:00+01:00', '03:30:00+01:00'],
      ].map(([from, to]) => ({
        start: `2027-10-31T${from}[Europe/Berlin]`,
        end: `2027-10-31T${to}[Europe/Berlin]`,
        due: undefined,
      }))
    );
    expect(new Set(items.map(item => item.id)).size).toBe(5);
  });

  it('excludes a timed occurrence given in another zone by its instant', () => {
    const start = z('2026-12-14T09:00');
    const rule: RecurrenceRule = { start, freq: 'daily' };
    const feature = withRecurrence({
      ruleOf: () => rule,
      excluded: () => [Temporal.ZonedDateTime.from('2026-12-15T08:00[UTC]')],
    });
    const items = feature.transformItems!(
      [event(start, undefined, rule)],
      context('2026-12-14', '2026-12-17')
    ) as Expanded[];
    expect(items.map(item => String(item.start))).toEqual([
      '2026-12-14T09:00:00+01:00[Europe/Berlin]',
      '2026-12-16T09:00:00+01:00[Europe/Berlin]',
    ]);
  });

  it('occurrence ids are stable and unique', () => {
    const start = z('2026-12-14T09:00');
    const items = [event(start, undefined, { start, freq: 'daily' })];
    const ids = expand(items, '2026-12-14', '2026-12-21').map(item => item.id);
    expect(ids).toHaveLength(7);
    expect(new Set(ids).size).toBe(7);
    expect(ids[1]).toBe('e::2026-12-15T09:00:00+01:00[Europe/Berlin]');
    expect(expand(items, '2026-12-14', '2026-12-21').map(item => item.id)).toEqual(ids);
    expect(expand(items, '2026-12-15', '2026-12-16').map(item => item.id)).toEqual([ids[1]]);
  });

  it('applyPlannerEdit edits the occurrence clone and leaves the master untouched', () => {
    const start = d('2026-12-14');
    const master = event(start, undefined, { start, freq: 'daily' });
    const occurrences = expand([master], '2026-12-14', '2026-12-16');
    const edit = {
      item: occurrences[1]!,
      span: { allDay: true as const, start: d('2026-12-20'), end: d('2026-12-21') },
    };
    const edited = applyPlannerEdit(occurrences, edit);
    expect(edited[0]).toBe(occurrences[0]);
    expect(edited[1]).toMatchObject({ occurrenceOf: 'e', start: d('2026-12-20') });
    expect(applyPlannerEdit([master], edit)).toEqual([master]);
  });
});
