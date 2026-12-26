import { describe, expect, it } from 'vitest';

import { eventItemType } from './item-types';
import { dayMarkers, isAllDayEntry, layoutLanes, layoutTimeGrid, limitLanes } from './layout';
import type { PlannerColumn, PlannerEntry } from './layout';
import type { PlannerCalendar, PlannerEvent, PlannerTime } from './types';

const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(`${s}[UTC]`);
const work: PlannerCalendar = { id: 'work', name: 'Work' };
const home: PlannerCalendar = { id: 'home', name: 'Home' };

function entry(id: string, start: PlannerTime, end?: PlannerTime, calendar = work): PlannerEntry {
  const item: PlannerEvent = { id, type: 'event', calendarId: calendar.id, start, end };
  return {
    item,
    definition: eventItemType as unknown as PlannerEntry['definition'],
    span: eventItemType.span(item),
    calendar,
  };
}

const week = (start = '2026-12-14', count = 7): PlannerColumn[] =>
  Array.from({ length: count }, (_, i) => ({ date: d(start).add({ days: i }) }));
const grid = (entries: PlannerEntry[], columns = week(), from = 0, to = 1440) =>
  layoutTimeGrid(entries, columns, 'UTC', from, to, 15);
const box = (boxes: ReturnType<typeof grid>, id: string) =>
  boxes
    .filter(b => b.entry.item.id === id)
    .map(b => ({ column: b.column, left: b.left, width: b.width }));

describe('isAllDayEntry', () => {
  it('treats only date spans as all-day', () => {
    expect(isAllDayEntry(entry('a', d('2026-12-15')))).toBe(true);
    expect(isAllDayEntry(entry('b', z('2026-12-15T08:00'), z('2026-12-16T08:00')))).toBe(false);
    expect(isAllDayEntry(entry('c', z('2026-12-15T08:00'), z('2026-12-15T09:00')))).toBe(false);
    expect(isAllDayEntry(entry('d', z('2026-12-15T08:00')))).toBe(false);
  });
});

describe('layoutTimeGrid', () => {
  it('positions a timed item by its minutes', () => {
    const [only] = grid([entry('a', z('2026-12-15T06:00'), z('2026-12-15T12:00'))]);
    expect(only).toMatchObject({ column: 1, top: 0.25, height: 0.25, left: 0, width: 1 });
  });

  it('packs overlapping items side by side', () => {
    const boxes = grid([
      entry('a', z('2026-12-15T09:00'), z('2026-12-15T11:00')),
      entry('b', z('2026-12-15T09:30'), z('2026-12-15T12:00')),
    ]);
    expect(box(boxes, 'a')).toEqual([{ column: 1, left: 0, width: 0.5 }]);
    expect(box(boxes, 'b')).toEqual([{ column: 1, left: 0.5, width: 0.5 }]);
  });

  it('nests an item that starts well after an overlapping one over it', () => {
    const boxes = grid([
      entry('long', z('2026-12-15T13:00'), z('2026-12-15T23:00')),
      entry('late', z('2026-12-15T19:00'), z('2026-12-15T21:00')),
    ]);
    expect(box(boxes, 'long')).toEqual([{ column: 1, left: 0, width: 1 }]);
    expect(box(boxes, 'late')).toEqual([{ column: 1, left: 0.15, width: 0.85 }]);
  });

  it('widens an item into free sub-columns to its right', () => {
    const boxes = grid([
      entry('long', z('2026-12-15T09:00'), z('2026-12-15T12:00')),
      entry('early', z('2026-12-15T09:00'), z('2026-12-15T09:20')),
      entry('late', z('2026-12-15T09:30'), z('2026-12-15T11:00')),
      entry('third', z('2026-12-15T09:10'), z('2026-12-15T09:30')),
    ]);
    expect(box(boxes, 'long')[0]?.width).toBeCloseTo(1 / 3);
    expect(box(boxes, 'late')[0]).toEqual({ column: 1, left: 1 / 3, width: 2 / 3 });
  });

  it('keeps items that only touch in separate clusters', () => {
    const boxes = grid([
      entry('a', z('2026-12-15T09:00'), z('2026-12-15T10:00')),
      entry('b', z('2026-12-15T10:00'), z('2026-12-15T11:00')),
    ]);
    expect(boxes.every(b => b.width === 1)).toBe(true);
  });

  it('splits an overnight item at midnight', () => {
    const boxes = grid([entry('night', z('2026-12-15T22:00'), z('2026-12-16T02:00'))]);
    expect(boxes.map(b => [b.column, b.startMinute, b.endMinute])).toEqual([
      [1, 1320, 1440],
      [2, 0, 120],
    ]);
  });

  it('splits a multi-day timed item into day segments that flag the cuts', () => {
    const boxes = grid([entry('long', z('2026-12-15T13:00'), z('2026-12-17T16:00'))]);
    expect(
      boxes.map(b => [b.column, b.startMinute, b.endMinute, b.continuesBefore, b.continuesAfter])
    ).toEqual([
      [1, 780, 1440, false, true],
      [2, 0, 1440, true, true],
      [3, 0, 960, true, false],
    ]);
  });

  it('clips to the visible hours and flags the cut', () => {
    const [only] = grid(
      [entry('a', z('2026-12-15T06:00'), z('2026-12-15T09:00'))],
      week(),
      480,
      1200
    );
    expect(only).toMatchObject({ top: 0, continuesBefore: true, continuesAfter: false });
    expect(only?.height).toBeCloseTo(60 / 720);
    expect(
      grid([entry('b', z('2026-12-15T05:00'), z('2026-12-15T06:00'))], week(), 480, 1200)
    ).toEqual([]);
  });

  it('places points with no height but packs them with a minimum duration', () => {
    const boxes = grid([entry('p', z('2026-12-15T09:00')), entry('q', z('2026-12-15T09:05'))]);
    expect(boxes.map(b => [b.point, b.height, b.width])).toEqual([
      [true, 0, 0.5],
      [true, 0, 0.5],
    ]);
  });

  it('skips all-day entries', () => {
    expect(grid([entry('a', d('2026-12-15'))])).toEqual([]);
  });

  it('routes entries to their calendar column in the columns layout', () => {
    const columns: PlannerColumn[] = [
      { date: d('2026-12-15'), calendarId: 'work' },
      { date: d('2026-12-15'), calendarId: 'home' },
    ];
    const boxes = grid(
      [
        entry('w', z('2026-12-15T09:00'), z('2026-12-15T10:00')),
        entry('h', z('2026-12-15T09:00'), z('2026-12-15T10:00'), home),
      ],
      columns
    );
    expect(box(boxes, 'w')).toEqual([{ column: 0, left: 0, width: 1 }]);
    expect(box(boxes, 'h')).toEqual([{ column: 1, left: 0, width: 1 }]);
  });

  it('routes a drag preview to the calendar it moves to', () => {
    const columns: PlannerColumn[] = [
      { date: d('2026-12-15'), calendarId: 'work' },
      { date: d('2026-12-15'), calendarId: 'home' },
    ];
    const moved = { ...entry('w', z('2026-12-15T09:00'), z('2026-12-15T10:00')), calendar: home };
    expect(box(grid([moved], columns), 'w')).toEqual([{ column: 1, left: 0, width: 1 }]);
  });
});

describe('layoutTimeGrid across DST', () => {
  const berlin = (s: string) => Temporal.ZonedDateTime.from(`${s}[Europe/Berlin]`);
  const columns = (date: string): PlannerColumn[] => [{ date: d(date) }];

  it('positions by wall clock on a 23-hour day', () => {
    const [only] = layoutTimeGrid(
      [entry('a', berlin('2026-03-29T01:00'), berlin('2026-03-29T04:00'))],
      columns('2026-03-29'),
      'Europe/Berlin',
      0,
      1440,
      15
    );
    expect([only?.startMinute, only?.endMinute]).toEqual([60, 240]);
  });

  it('keeps an item inside the repeated hour on a 25-hour day', () => {
    const start = berlin('2026-10-25T02:30').withTimeZone('Europe/Berlin');
    const [only] = layoutTimeGrid(
      [entry('a', start, start.add({ hours: 2 }))],
      columns('2026-10-25'),
      'Europe/Berlin',
      0,
      1440,
      15
    );
    expect(only?.startMinute).toBe(150);
    expect(only?.endMinute).toBeGreaterThan(only?.startMinute ?? 0);
  });

  it('keeps an item that ends earlier on the wall clock than it starts in the repeated hour', () => {
    const start = Temporal.ZonedDateTime.from('2026-11-01T01:30-04:00[America/New_York]');
    const [only] = layoutTimeGrid(
      [entry('a', start, start.add({ minutes: 45 }))],
      columns('2026-11-01'),
      'America/New_York',
      0,
      1440,
      15
    );
    expect([only?.startMinute, only?.endMinute]).toEqual([90, 135]);
  });
});

describe('layoutLanes', () => {
  it('puts non-overlapping bars in the same lane and longer bars first', () => {
    const bars = layoutLanes(
      [
        entry('mon', d('2026-12-14')),
        entry('tue', d('2026-12-15')),
        entry('long', d('2026-12-14'), d('2026-12-17')),
      ],
      week(),
      'UTC'
    );
    const lanes = Object.fromEntries(bars.map(b => [b.entry.item.id, [b.lane, b.start, b.end]]));
    expect(lanes).toEqual({ long: [0, 0, 3], mon: [1, 0, 1], tue: [1, 1, 2] });
  });

  it('clips bars to the visible week and flags the continuation', () => {
    const [bar] = layoutLanes([entry('x', d('2026-12-10'), d('2026-12-16'))], week(), 'UTC');
    expect(bar).toMatchObject({ start: 0, end: 2, continuesBefore: true, continuesAfter: false });
  });

  it('keeps a timed span shorter than a day on its start day', () => {
    const bars = layoutLanes(
      [
        entry('late', z('2026-12-15T23:00'), z('2026-12-16T01:00')),
        entry('full', z('2026-12-17T09:00'), z('2026-12-18T09:00')),
      ],
      week(),
      'UTC'
    );
    expect(bars.map(b => [b.entry.item.id, b.start, b.end, b.continuesAfter])).toEqual([
      ['late', 1, 2, false],
      ['full', 3, 5, false],
    ]);
  });

  it('skips hidden days', () => {
    const workWeek = week('2026-12-14', 5);
    const [bar] = layoutLanes([entry('x', d('2026-12-18'), d('2026-12-22'))], workWeek, 'UTC');
    expect(bar).toMatchObject({ start: 4, end: 5, continuesBefore: false, continuesAfter: true });
    expect(layoutLanes([entry('y', d('2026-12-19'), d('2026-12-21'))], workWeek, 'UTC')).toEqual(
      []
    );
  });

  it('splits bars per day in the columns layout', () => {
    const columns: PlannerColumn[] = [
      { date: d('2026-12-14'), calendarId: 'work' },
      { date: d('2026-12-14'), calendarId: 'home' },
      { date: d('2026-12-15'), calendarId: 'work' },
      { date: d('2026-12-15'), calendarId: 'home' },
    ];
    const bars = layoutLanes([entry('x', d('2026-12-14'), d('2026-12-16'))], columns, 'UTC');
    expect(bars.map(b => [b.start, b.end, b.continuesBefore, b.continuesAfter])).toEqual([
      [0, 1, false, true],
      [2, 3, true, false],
    ]);
  });
});

describe('layoutLanes with doneLast', () => {
  const task = (id: string, start: PlannerTime, done: boolean, end?: PlannerTime) => {
    const base = entry(id, start, end);
    return { ...base, definition: { ...base.definition, state: () => ({ done }) } };
  };

  it('puts done one-day bars after the open ones and keeps multi-day bars first', () => {
    const entries = [
      task('a-done', d('2026-12-14'), true),
      task('b-open', z('2026-12-14T09:00'), false),
      task('c-long', d('2026-12-14'), true, d('2026-12-16')),
    ];
    const order = (doneLast: boolean) =>
      layoutLanes(entries, week(), 'UTC', doneLast).map(b => [b.entry.item.id, b.lane]);
    expect(order(false)).toEqual([
      ['c-long', 0],
      ['a-done', 1],
      ['b-open', 2],
    ]);
    expect(order(true)).toEqual([
      ['c-long', 0],
      ['b-open', 1],
      ['a-done', 2],
    ]);
  });
});

describe('limitLanes', () => {
  const bars = layoutLanes(
    [
      entry('a', d('2026-12-15')),
      entry('b', d('2026-12-15')),
      entry('c', d('2026-12-15')),
      entry('d', d('2026-12-16')),
    ],
    week(),
    'UTC'
  );

  it('keeps every lane when they fit', () => {
    expect(limitLanes(bars, 7, 3)).toMatchObject({ lanes: 3, hidden: [0, 0, 0, 0, 0, 0, 0] });
  });

  it('turns the last lane into a "+N more" lane', () => {
    const limited = limitLanes(bars, 7, 2);
    expect(limited.lanes).toBe(2);
    expect(limited.bars.every(b => b.lane === 0)).toBe(true);
    expect(limited.hidden).toEqual([0, 2, 0, 0, 0, 0, 0]);
  });

  it('keeps an item visible in place of the last visible bar', () => {
    const limited = limitLanes(bars, 7, 2, 'c');
    expect(limited.bars.map(b => [b.entry.item.id, b.lane])).toEqual([
      ['c', 0],
      ['d', 0],
    ]);
    expect(limited.hidden).toEqual([0, 2, 0, 0, 0, 0, 0]);
    expect(limitLanes(bars, 7, 1, 'c').bars).toEqual([]);
  });
});

describe('dayMarkers', () => {
  it('counts items and their calendars per day inside the range', () => {
    const markers = dayMarkers(
      [
        entry('a', d('2026-12-14'), d('2026-12-16')),
        entry('b', z('2026-12-15T09:00'), z('2026-12-15T10:00'), home),
        entry('c', d('2026-12-01')),
      ],
      d('2026-12-14'),
      d('2026-12-21'),
      'UTC'
    );
    expect(markers.get('2026-12-14')).toEqual({ count: 1, calendars: [work] });
    expect(markers.get('2026-12-15')).toEqual({ count: 2, calendars: [work, home] });
    expect(markers.has('2026-12-01')).toBe(false);
  });
});
