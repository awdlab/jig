import { isPlainDate } from './temporal';

import type {
  PlannerCalendar,
  PlannerEvent,
  PlannerItem,
  PlannerPlacement,
  PlannerSpan,
  PlannerTask,
} from './types';

/** What an item type's `label` receives besides the item. */
export interface PlannerLabelContext {
  calendar: PlannerCalendar | undefined;
  /** The localized time range; empty for all-day items. */
  timeLabel: string;
  placement: PlannerPlacement;
}

/** A per-item flag: a constant, or a function of the item. */
// Method syntax keeps the function parameter bivariant, so flags of a subtype stay assignable.
export type PlannerItemFlag<T> = boolean | { check(item: T): boolean }['check'];

/**
 * Describes one kind of planner item: where it sits in time, what the user may do with it and how
 * an edit is written back. Templates are registered separately with `jigPlannerItemType`.
 */
export interface PlannerItemType<T extends PlannerItem = PlannerItem> {
  /** The value of `item.type` this definition handles. */
  type: string;
  /** Where the item sits in time. */
  span(item: T): PlannerSpan;
  /** Whether the item can be dragged. @default true */
  movable?: PlannerItemFlag<T>;
  /** Whether the item can be resized; points never can. @default true */
  resizable?: PlannerItemFlag<T>;
  /** Whether a drag may move the item between the all-day row and the time grid. @default true */
  convertible?: PlannerItemFlag<T>;
  /** The accessible name; defaults to the title, time and calendar. */
  label?(item: T, context: PlannerLabelContext): string;
  /** Returns a copy of the item placed at `span` in `calendarId`; used by {@link applyPlannerEdit}. */
  apply?(item: T, span: PlannerSpan, calendarId: string): T;
  /** Item state exposed as `data-*` attributes on the item element, for styling; `false` omits one. */
  state?(item: T): Record<string, string | boolean>;
  /** The suffix appended to the accessible name, such as "done" for a completed task. */
  stateLabel?(item: T, strings: { done: string }): string | undefined;
  /**
   * Keyboard shortcuts on a focused item that emit `itemActionTriggered`, by key combination such
   * as `'Control+Enter'` (modifiers in the order Control, Meta, Alt, Shift).
   */
  keyActions?: Record<string, string>;
}

/** The key combination of a keyboard event, as used by {@link PlannerItemType.keyActions}. */
export function keyCombination(event: KeyboardEvent): string {
  return [
    event.ctrlKey && 'Control',
    event.metaKey && 'Meta',
    event.altKey && 'Alt',
    event.shiftKey && 'Shift',
    event.key,
  ]
    .filter(Boolean)
    .join('+');
}

/** Resolves a {@link PlannerItemFlag} for an item. */
export function itemFlag<T>(
  flag: PlannerItemFlag<T> | undefined,
  item: T,
  fallback = true
): boolean {
  if (flag === undefined) return fallback;
  return typeof flag === 'function' ? flag(item) : flag;
}

/** Turns a start and an optional exclusive end into a span. */
function rangeSpan(start: PlannerEvent['start'], end: PlannerEvent['end']): PlannerSpan {
  if (isPlainDate(start)) {
    const endDay = end && isPlainDate(end) ? end : start.add({ days: 1 });
    return {
      allDay: true,
      start,
      end: Temporal.PlainDate.compare(endDay, start) > 0 ? endDay : start.add({ days: 1 }),
    };
  }
  if (!end || isPlainDate(end) || Temporal.ZonedDateTime.compare(end, start) <= 0) {
    return { point: start };
  }
  return { allDay: false, start, end };
}

/** The built-in event type. */
export const eventItemType: PlannerItemType<PlannerEvent> = {
  type: 'event',
  span: item => rangeSpan(item.start, item.end),
  apply: (item, span, calendarId) =>
    'point' in span
      ? { ...item, calendarId, start: span.point, end: undefined }
      : { ...item, calendarId, start: span.start, end: span.end },
};

/** The built-in task type. */
export const taskItemType: PlannerItemType<PlannerTask> = {
  type: 'task',
  span: item => {
    if (isPlainDate(item.due)) {
      const start = item.start && isPlainDate(item.start) ? item.start : item.due;
      return rangeSpan(start, item.due.add({ days: 1 }));
    }
    return item.start && !isPlainDate(item.start)
      ? rangeSpan(item.start, item.due)
      : { point: item.due };
  },
  apply: (item, span, calendarId) => {
    if ('point' in span) {
      return { ...item, calendarId, due: span.point, start: undefined };
    }
    if (span.allDay) {
      const due = span.end.subtract({ days: 1 });
      return {
        ...item,
        calendarId,
        due,
        start: Temporal.PlainDate.compare(due, span.start) > 0 ? span.start : undefined,
      };
    }
    return { ...item, calendarId, start: span.start, due: span.end };
  },
  state: item => ({ done: !!item.done }),
  stateLabel: (item, strings) => (item.done ? strings.done : undefined),
  keyActions: { 'Control+Enter': 'toggle', 'Meta+Enter': 'toggle' },
};

/** The item types every planner knows. */
export const BUILT_IN_ITEM_TYPES: readonly PlannerItemType[] = [
  eventItemType as unknown as PlannerItemType,
  taskItemType as unknown as PlannerItemType,
];

/**
 * Writes a move or resize back into an item list: returns a new list with the edited item replaced.
 * Uses the item type's `apply`; items of types without one are returned unchanged.
 */
export function applyPlannerEdit<T extends PlannerItem>(
  items: readonly T[],
  edit: { item: T; span: PlannerSpan; calendarId?: string },
  types: readonly PlannerItemType[] = BUILT_IN_ITEM_TYPES
): T[] {
  const definition = types.find(t => t.type === edit.item.type) as PlannerItemType<T> | undefined;
  if (!definition?.apply) {
    return [...items];
  }
  const updated = definition.apply(edit.item, edit.span, edit.calendarId ?? edit.item.calendarId);
  return items.map(item => (item.id === edit.item.id ? updated : item));
}
