import type { TemplateRef } from '@angular/core';

/** A planner date: `PlainDate` for all-day values, `ZonedDateTime` for timed ones. */
export type PlannerTime = Temporal.PlainDate | Temporal.ZonedDateTime;

/** The views the planner can show. */
export type PlannerView = 'day' | 'week' | 'month' | 'year' | 'agenda';

/** Whether months can be swiped, and if so with their items (`full`) or as an empty day grid (`grid`) until they rest. */
export type PlannerSwipe = false | 'full' | 'grid';

/** How the day and week views arrange calendars: all in one column, or one sub-column each. */
export type PlannerLayout = 'stacked' | 'columns';

/**
 * How times are written (the gutter's hours and every item's times), on top of the locale's own style: `{ hour: '2-digit' }`
 * pads the hour (`09:00`), `hourCycle` / `hour12` pick a 12- or 24-hour clock. Unset keeps the locale's default.
 */
export type PlannerTimeFormat = Pick<Intl.DateTimeFormatOptions, 'hour' | 'hourCycle' | 'hour12'>;

/** A calendar items belong to, such as "Work" or one family member. */
export interface PlannerCalendar {
  id: string;
  name: string;
  /** A palette name (`primary`, `success`, …) or any CSS colour. */
  color?: string;
  /** Hidden calendars keep their items out of every view. Unset counts as visible. */
  visible?: boolean;
}

/** The fields the planner itself reads; item types add their own. */
export interface PlannerItem {
  id: string;
  /** The registered item type that lays out and renders the item, e.g. `'event'` or `'task'`. */
  type: string;
  calendarId: string;
  title?: string;
}

/** The built-in event: a span from `start` to an exclusive `end`. */
export interface PlannerEvent extends PlannerItem {
  type: 'event';
  start: PlannerTime;
  /** Exclusive. Unset means one day for a `PlainDate` start, a point in time otherwise. */
  end?: PlannerTime;
  location?: string;
}

/** The built-in task: due on a day or at a time, optionally time-boxed from `start`. */
export interface PlannerTask extends PlannerItem {
  type: 'task';
  /** A `PlainDate` due date is inclusive. */
  due: PlannerTime;
  /** Turns the task into a block from `start` to `due`. */
  start?: PlannerTime;
  done?: boolean;
}

/** Where an item sits in time, as reported by its item type. */
export type PlannerSpan =
  | { allDay: true; start: Temporal.PlainDate; end: Temporal.PlainDate }
  | { allDay: false; start: Temporal.ZonedDateTime; end: Temporal.ZonedDateTime }
  | { point: Temporal.ZonedDateTime };

/** An all-day or timed span; points have no duration to edit. */
export type PlannerRangeSpan = Exclude<PlannerSpan, { point: Temporal.ZonedDateTime }>;

/** A change the user proposes by dragging, resizing or selecting a range. */
export interface PlannerEdit<T extends PlannerItem = PlannerItem> {
  action: 'move' | 'resize' | 'create';
  /** The edited item; unset when creating. */
  item?: T;
  span: PlannerSpan;
  /** The target calendar, set when the edit lands in a calendar column. */
  calendarId?: string;
}

/** The visible range and settings, as passed to features. */
export interface PlannerRangeContext {
  view: PlannerView;
  /** The first visible day. */
  start: Temporal.PlainDate;
  /** The day after the last visible day. */
  end: Temporal.PlainDate;
  timeZone: string;
  calendars: readonly PlannerCalendar[];
}

/** A background band drawn behind items, such as working hours or busy time. */
export interface PlannerDecoration {
  span: PlannerRangeSpan;
  /** Restricts the band to one calendar column; unset covers the whole day. */
  calendarId?: string;
  /** Becomes the band's `data-decoration` attribute, for styling. */
  kind: string;
  label?: string;
}

/** A user activating an empty slot or selecting a range of slots. */
export interface PlannerSlotEvent {
  start: PlannerTime;
  /** Exclusive. */
  end: PlannerTime;
  /** The calendar column, in the `columns` layout. */
  calendarId?: string;
}

/**
 * Something dragged in from outside the planner (with `externalDrop`) and dropped on a slot or day. The planner only says
 * where: read what was dragged from `dataTransfer` and create or move the item yourself.
 */
export interface PlannerExternalDropEvent extends PlannerSlotEvent {
  /** What the drag carries, as set by its `dragstart` (e.g. `dataTransfer.setData('text/plain', id)`). */
  dataTransfer: DataTransfer;
  /** The drop event itself. */
  nativeEvent: DragEvent;
}

/** A user activating an item. */
export interface PlannerItemEvent<T extends PlannerItem = PlannerItem> {
  item: T;
  event: Event;
}

/** An item moved to a new place, before the app has applied it. */
export interface PlannerItemMovedEvent<T extends PlannerItem = PlannerItem> {
  item: T;
  span: PlannerSpan;
  calendarId: string;
}

/** An item resized, before the app has applied it. */
export interface PlannerItemResizedEvent<T extends PlannerItem = PlannerItem> {
  item: T;
  span: PlannerRangeSpan;
}

/** An action an item template triggered, such as ticking a task. */
export interface PlannerItemActionEvent<T extends PlannerItem = PlannerItem> {
  item: T;
  action: string;
}

/** Where an item is rendered: a block in the time grid, a marker, an all-day bar or a month chip. */
export type PlannerPlacement = 'timed' | 'point' | 'all-day' | 'chip' | 'agenda';

/** The context of an item template. */
export interface PlannerItemContext<T extends PlannerItem = PlannerItem> {
  /** The item. */
  $implicit: T;
  span: PlannerSpan;
  placement: PlannerPlacement;
  calendar: PlannerCalendar | undefined;
  /** The localized time range, empty for all-day items. */
  timeLabel: string;
  /** The localized start time, empty for all-day items. */
  startLabel: string;
  /** Asks the app to perform an action; emitted as `itemActionTriggered`. */
  action: (name: string) => void;
}

/** The context of a decoration template. */
export interface PlannerDecorationContext {
  $implicit: PlannerDecoration;
}

/** An item template registered for one placement. */
export type PlannerItemTemplate<T extends PlannerItem = PlannerItem> = TemplateRef<
  PlannerItemContext<T>
>;

/** Marks an item `withRecurrence` expanded from a recurring master; its `id` is `${occurrenceOf}::${occurrenceStart}`. */
export interface PlannerOccurrence {
  /** The id of the recurring master item. */
  occurrenceOf: string;
  /** The occurrence's start as produced by the rule, before any edit. */
  occurrenceStart: Temporal.PlainDate | Temporal.ZonedDateTime;
}
