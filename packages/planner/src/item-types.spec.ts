import { describe, expect, it } from 'vitest';

import { applyPlannerEdit, eventItemType, itemFlag, taskItemType } from './item-types';
import type { PlannerEvent, PlannerSpan, PlannerTask } from './types';

const d = (s: string) => Temporal.PlainDate.from(s);
const z = (s: string) => Temporal.ZonedDateTime.from(`${s}[UTC]`);
const show = (span: PlannerSpan) =>
  'point' in span
    ? { point: String(span.point) }
    : { allDay: span.allDay, start: String(span.start), end: String(span.end) };

const event = (start: PlannerEvent['start'], end?: PlannerEvent['end']): PlannerEvent => ({
  id: 'e',
  type: 'event',
  calendarId: 'work',
  start,
  end,
});
const task = (due: PlannerTask['due'], start?: PlannerTask['start']): PlannerTask => ({
  id: 't',
  type: 'task',
  calendarId: 'work',
  due,
  start,
});

describe('eventItemType.span', () => {
  it('defaults an all-day event to one day', () => {
    expect(show(eventItemType.span(event(d('2026-12-15'))))).toEqual({
      allDay: true,
      start: '2026-12-15',
      end: '2026-12-16',
    });
  });

  it('turns a timed event without a later end into a point', () => {
    expect('point' in eventItemType.span(event(z('2026-12-15T09:00')))).toBe(true);
    expect('point' in eventItemType.span(event(z('2026-12-15T09:00'), z('2026-12-15T08:00')))).toBe(
      true
    );
  });

  it('keeps a timed range', () => {
    expect(
      show(eventItemType.span(event(z('2026-12-15T09:00'), z('2026-12-15T10:00'))))
    ).toMatchObject({
      allDay: false,
    });
  });
});

describe('taskItemType.span', () => {
  it('treats a date due as inclusive', () => {
    expect(show(taskItemType.span(task(d('2026-12-15'))))).toEqual({
      allDay: true,
      start: '2026-12-15',
      end: '2026-12-16',
    });
    expect(show(taskItemType.span(task(d('2026-12-17'), d('2026-12-15'))))).toEqual({
      allDay: true,
      start: '2026-12-15',
      end: '2026-12-18',
    });
  });

  it('is a point at a due time and a block with a start', () => {
    expect('point' in taskItemType.span(task(z('2026-12-15T17:00')))).toBe(true);
    expect(show(taskItemType.span(task(z('2026-12-15T17:00'), z('2026-12-15T15:00'))))).toEqual({
      allDay: false,
      start: '2026-12-15T15:00:00+00:00[UTC]',
      end: '2026-12-15T17:00:00+00:00[UTC]',
    });
  });
});

describe('apply', () => {
  it('writes an all-day span back into an inclusive task due date', () => {
    const moved = taskItemType.apply?.(
      task(d('2026-12-15')),
      { allDay: true, start: d('2026-12-18'), end: d('2026-12-19') },
      'home'
    );
    expect(moved).toMatchObject({ calendarId: 'home', start: undefined });
    expect(String(moved?.due)).toBe('2026-12-18');
  });

  it('round-trips a task span through apply', () => {
    const original = task(z('2026-12-15T17:00'), z('2026-12-15T15:00'));
    const span = taskItemType.span(original);
    expect(show(taskItemType.span(taskItemType.apply!(original, span, 'work')))).toEqual(
      show(span)
    );
  });

  it('clears an event end when it becomes a point', () => {
    const moved = eventItemType.apply?.(
      event(z('2026-12-15T09:00'), z('2026-12-15T10:00')),
      { point: z('2026-12-16T09:00') },
      'work'
    );
    expect(moved?.end).toBeUndefined();
  });
});

describe('applyPlannerEdit', () => {
  it('replaces only the edited item', () => {
    const other = { ...event(d('2026-12-01')), id: 'other' };
    const items = [event(d('2026-12-15')), other];
    const result = applyPlannerEdit(items, {
      item: items[0]!,
      span: { allDay: true, start: d('2026-12-16'), end: d('2026-12-17') },
    });
    expect(String((result[0] as PlannerEvent).start)).toBe('2026-12-16');
    expect(result[1]).toBe(other);
    expect(items[0]?.start.toString()).toBe('2026-12-15');
  });

  it('leaves items of unknown types alone', () => {
    const items = [{ id: 'x', type: 'booking', calendarId: 'work' }];
    expect(
      applyPlannerEdit(items, { item: items[0]!, span: { point: z('2026-12-15T09:00') } })
    ).toEqual(items);
  });
});

describe('itemFlag', () => {
  it('resolves constants, functions and the fallback', () => {
    expect(itemFlag(undefined, {})).toBe(true);
    expect(itemFlag(undefined, {}, false)).toBe(false);
    expect(itemFlag(false, {})).toBe(false);
    expect(itemFlag((item: { locked: boolean }) => !item.locked, { locked: true })).toBe(false);
  });
});
