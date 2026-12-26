import { dayDiff, MINUTES_PER_DAY, minuteOfDay, spanDays } from './temporal';

import type { PlannerItemType } from './item-types';
import type { PlannerCalendar, PlannerItem, PlannerSpan } from './types';

/** An item with its resolved type, span and calendar. */
export interface PlannerEntry<T extends PlannerItem = PlannerItem> {
  item: T;
  definition: PlannerItemType<T>;
  span: PlannerSpan;
  calendar: PlannerCalendar | undefined;
}

/** A column of the day, week or month grid: a day, and in the `columns` layout a calendar. */
export interface PlannerColumn {
  date: Temporal.PlainDate;
  calendarId?: string;
}

/** An item segment positioned inside one time-grid column, in fractions of the column. */
export interface TimedBox<T extends PlannerItem = PlannerItem> {
  entry: PlannerEntry<T>;
  column: number;
  /** 0..1 from the top of the visible hours. */
  top: number;
  height: number;
  /** 0..1 from the left of the column. */
  left: number;
  width: number;
  startMinute: number;
  endMinute: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
  point: boolean;
}

/** An item bar spanning columns in a lane of the all-day row or a month week. */
export interface LaneBar<T extends PlannerItem = PlannerItem> {
  entry: PlannerEntry<T>;
  /** First column, inclusive. */
  start: number;
  /** Last column, exclusive. */
  end: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/** Whether an entry belongs in the all-day row of the time grid rather than in the grid itself. */
export function isAllDayEntry(entry: PlannerEntry): boolean {
  return 'allDay' in entry.span && entry.span.allDay;
}

/** Whether the entry's type reports it as done, such as a ticked task. */
export function isDoneEntry(entry: PlannerEntry): boolean {
  return !!entry.definition.state?.(entry.item)['done'];
}

/** Whether a column accepts an entry: always in the stacked layout, by calendar in the columns layout. */
function columnAccepts(column: PlannerColumn, entry: PlannerEntry): boolean {
  return (
    column.calendarId === undefined ||
    column.calendarId === (entry.calendar?.id ?? entry.item.calendarId)
  );
}

/**
 * Lays out timed entries in day columns: clips them to the visible hours, splits them at midnight
 * and packs overlapping segments side by side, widening each into free columns to its right.
 *
 * @param minPackMinutes - The minimum duration a segment counts as when packing, so very short
 *   items and points don't overlap visually.
 */
export function layoutTimeGrid<T extends PlannerItem>(
  entries: readonly PlannerEntry<T>[],
  columns: readonly PlannerColumn[],
  timeZone: string,
  visibleStart: number,
  visibleEnd: number,
  minPackMinutes: number
): TimedBox<T>[] {
  const range = Math.max(1, visibleEnd - visibleStart);
  const boxes: TimedBox<T>[] = [];
  columns.forEach((column, columnIndex) => {
    const segments: TimedBox<T>[] = [];
    for (const entry of entries) {
      if (!columnAccepts(column, entry) || isAllDayEntry(entry)) continue;
      const span = entry.span;
      let start: number;
      let end: number;
      let cutBefore = false;
      let cutAfter = false;
      const point = 'point' in span;
      if ('point' in span) {
        if (!span.point.withTimeZone(timeZone).toPlainDate().equals(column.date)) continue;
        start = minuteOfDay(span.point, column.date, timeZone);
        end = start;
      } else {
        if (span.allDay) continue;
        start = minuteOfDay(span.start, column.date, timeZone);
        end = minuteOfDay(span.end, column.date, timeZone);
        // Inside the repeated fall-back hour the wall clock runs backwards, so fall back to elapsed time.
        if (end <= start) {
          end = Math.min(MINUTES_PER_DAY, start + span.start.until(span.end).total('minutes'));
        }
        const days = spanDays(span, timeZone);
        if (
          Temporal.PlainDate.compare(column.date, days.start) < 0 ||
          Temporal.PlainDate.compare(column.date, days.end) >= 0 ||
          end <= start
        ) {
          continue;
        }
        cutBefore = Temporal.PlainDate.compare(column.date, days.start) > 0;
        cutAfter = Temporal.PlainDate.compare(column.date.add({ days: 1 }), days.end) < 0;
      }
      const clippedStart = Math.max(start, visibleStart);
      const clippedEnd = Math.min(point ? start : end, visibleEnd);
      if (point ? start < visibleStart || start > visibleEnd : clippedEnd <= clippedStart) continue;
      segments.push({
        entry,
        column: columnIndex,
        top: (clippedStart - visibleStart) / range,
        height: point ? 0 : (clippedEnd - clippedStart) / range,
        left: 0,
        width: 1,
        startMinute: start,
        endMinute: end,
        continuesBefore: cutBefore || (!point && start < visibleStart),
        continuesAfter: cutAfter || (!point && end > visibleEnd),
        point,
      });
    }
    packColumn(segments, visibleStart, minPackMinutes);
    boxes.push(...segments);
  });
  return boxes;
}

/** Packs the segments of one column in place: overlap clusters, greedy sub-columns, widening. */
function packColumn(segments: TimedBox[], visibleStart: number, minPackMinutes: number): void {
  const startOf = (s: TimedBox) => Math.max(s.startMinute, visibleStart);
  const endOf = (s: TimedBox) => Math.max(s.endMinute, startOf(s) + minPackMinutes);
  segments.sort(
    (a, b) =>
      startOf(a) - startOf(b) ||
      endOf(b) - endOf(a) ||
      a.entry.item.id.localeCompare(b.entry.item.id)
  );
  let cluster: TimedBox[] = [];
  let clusterEnd = -Infinity;
  const flush = () => {
    if (cluster.length) placeCluster(cluster, startOf, endOf);
    cluster = [];
  };
  for (const segment of segments) {
    if (startOf(segment) >= clusterEnd) {
      flush();
      clusterEnd = -Infinity;
    }
    cluster.push(segment);
    clusterEnd = Math.max(clusterEnd, endOf(segment));
  }
  flush();
}

/** An item starting this much after an overlapping one nests over it instead of sharing its width. */
// ponytail: fixed minutes, derive from the title and slot heights if slots get much shorter or taller
const NEST_MINUTES = 45;
/** The indent of each nesting level, as a share of a column. */
const NEST_INDENT = 0.15;

function placeCluster(
  cluster: TimedBox[],
  startOf: (s: TimedBox) => number,
  endOf: (s: TimedBox) => number
): void {
  const overlaps = (a: TimedBox, b: TimedBox) => startOf(a) < endOf(b) && startOf(b) < endOf(a);
  const conflicts = (a: TimedBox, b: TimedBox) =>
    overlaps(a, b) && Math.abs(startOf(a) - startOf(b)) < NEST_MINUTES;
  const columns: TimedBox[][] = [];
  const columnOf = new Map<TimedBox, number>();
  for (const segment of cluster) {
    let column = columns.findIndex(list => !list.some(other => conflicts(other, segment)));
    if (column === -1) {
      column = columns.length;
      columns.push([]);
    }
    columns[column]?.push(segment);
    columnOf.set(segment, column);
  }
  const count = columns.length;
  for (const segment of cluster) {
    const column = columnOf.get(segment) ?? 0;
    const list = columns[column] ?? [];
    const below = list.slice(0, list.indexOf(segment)).filter(other => overlaps(other, segment));
    const indent = Math.min(3, below.length) * NEST_INDENT;
    let span = 1;
    for (let next = column + 1; next < count; next++) {
      if (columns[next]?.some(other => overlaps(other, segment))) break;
      span++;
    }
    segment.left = (column + indent) / count;
    segment.width = (span - indent) / count;
  }
}

/**
 * The days an entry covers as a bar: a timed span shorter than a day stays on the day it starts,
 * even when it runs past midnight.
 */
export function laneDays(
  span: PlannerSpan,
  timeZone: string
): { start: Temporal.PlainDate; end: Temporal.PlainDate } {
  const days = spanDays(span, timeZone);
  if ('point' in span || span.allDay) return days;
  const dayAfter = span.start.withTimeZone(timeZone).add({ days: 1 });
  return Temporal.ZonedDateTime.compare(span.end, dayAfter) < 0
    ? { start: days.start, end: days.start.add({ days: 1 }) }
    : days;
}

/** Maps a day range onto visible column indices, or `null` when none of its days is visible. */
function columnRange(
  columns: readonly PlannerColumn[],
  start: Temporal.PlainDate,
  end: Temporal.PlainDate,
  accepts: (column: PlannerColumn) => boolean
): { first: number; last: number } | null {
  let first = -1;
  let last = -1;
  columns.forEach((column, index) => {
    if (!accepts(column)) return;
    if (
      Temporal.PlainDate.compare(column.date, start) >= 0 &&
      Temporal.PlainDate.compare(column.date, end) < 0
    ) {
      if (first === -1) first = index;
      last = index;
    }
  });
  return first === -1 ? null : { first, last };
}

/**
 * Assigns entries to lanes over a row of columns: each bar takes the first lane free over all its
 * columns. In the `columns` layout bars are split per day, since a calendar's columns aren't adjacent.
 *
 * @param doneLast - Places done one-day bars after the open ones that start on the same day.
 */
export function layoutLanes<T extends PlannerItem>(
  entries: readonly PlannerEntry<T>[],
  columns: readonly PlannerColumn[],
  timeZone: string,
  doneLast = false
): LaneBar<T>[] {
  const doneRank = (bar: LaneBar<T>) =>
    Number(doneLast && bar.end - bar.start === 1 && isDoneEntry(bar.entry));
  const split = columns.some(column => column.calendarId !== undefined);
  const bars: LaneBar<T>[] = [];
  for (const entry of entries) {
    const days = laneDays(entry.span, timeZone);
    if (split) {
      columns.forEach((column, index) => {
        if (!columnAccepts(column, entry)) return;
        if (
          Temporal.PlainDate.compare(column.date, days.start) >= 0 &&
          Temporal.PlainDate.compare(column.date, days.end) < 0
        ) {
          bars.push({
            entry,
            start: index,
            end: index + 1,
            lane: 0,
            continuesBefore: Temporal.PlainDate.compare(days.start, column.date) < 0,
            continuesAfter: Temporal.PlainDate.compare(column.date.add({ days: 1 }), days.end) < 0,
          });
        }
      });
      continue;
    }
    const range = columnRange(columns, days.start, days.end, () => true);
    if (!range) continue;
    const firstDate = columns[range.first]?.date;
    const lastDate = columns[range.last]?.date;
    if (!firstDate || !lastDate) continue;
    bars.push({
      entry,
      start: range.first,
      end: range.last + 1,
      lane: 0,
      continuesBefore: Temporal.PlainDate.compare(days.start, firstDate) < 0,
      continuesAfter: Temporal.PlainDate.compare(lastDate.add({ days: 1 }), days.end) < 0,
    });
  }
  bars.sort(
    (a, b) =>
      a.start - b.start ||
      b.end - b.start - (a.end - a.start) ||
      doneRank(a) - doneRank(b) ||
      Number(isAllDayEntry(b.entry)) - Number(isAllDayEntry(a.entry)) ||
      startKey(a.entry, timeZone) - startKey(b.entry, timeZone) ||
      a.entry.item.id.localeCompare(b.entry.item.id)
  );
  const lanes: boolean[][] = [];
  for (const bar of bars) {
    let lane = lanes.findIndex(used => !used.slice(bar.start, bar.end).some(Boolean));
    if (lane === -1) {
      lane = lanes.length;
      lanes.push(Array.from({ length: columns.length }, () => false));
    }
    const used = lanes[lane];
    if (used) used.fill(true, bar.start, bar.end);
    bar.lane = lane;
  }
  return bars;
}

/** Sorts timed entries of a day by start time. */
function startKey(entry: PlannerEntry, timeZone: string): number {
  const span = entry.span;
  if ('point' in span) return span.point.withTimeZone(timeZone).epochMilliseconds;
  if (span.allDay) return -Infinity;
  return span.start.epochMilliseconds;
}

/** The lanes of a month week or the all-day row after applying a lane limit, plus the hidden counts per column. */
export interface LimitedLanes<T extends PlannerItem = PlannerItem> {
  bars: LaneBar<T>[];
  /** Hidden entries per column, for the "+N more" buttons. */
  hidden: number[];
  /** The lanes in use, including the "+N more" lane. */
  lanes: number;
}

/**
 * Applies a lane limit: when some column needs more lanes, the last allowed lane turns into
 * "+N more" buttons for the columns that overflow.
 *
 * @param keptId - An item that stays visible: it takes the last visible lane from the bars there.
 */
export function limitLanes<T extends PlannerItem>(
  bars: readonly LaneBar<T>[],
  columnCount: number,
  maxLanes: number,
  keptId: string | null = null
): LimitedLanes<T> {
  const needed = bars.reduce((max, bar) => Math.max(max, bar.lane + 1), 0);
  if (needed <= maxLanes) {
    return { bars: [...bars], hidden: Array.from({ length: columnCount }, () => 0), lanes: needed };
  }
  const visibleLanes = Math.max(0, maxLanes - 1);
  const hidden = Array.from({ length: columnCount }, () => 0);
  const visible: LaneBar<T>[] = [];
  const lastLane = visibleLanes - 1;
  const kept = bars.filter(
    bar => visibleLanes > 0 && bar.entry.item.id === keptId && bar.lane > lastLane
  );
  const givesWay = (bar: LaneBar<T>) =>
    bar.lane === lastLane && kept.some(k => k.start < bar.end && bar.start < k.end);
  for (const bar of bars) {
    if (kept.includes(bar)) {
      visible.push({ ...bar, lane: lastLane });
    } else if (bar.lane < visibleLanes && !givesWay(bar)) {
      visible.push(bar);
    } else {
      for (let column = bar.start; column < bar.end; column++) {
        hidden[column] = (hidden[column] ?? 0) + 1;
      }
    }
  }
  return { bars: visible, hidden, lanes: maxLanes };
}

/** The calendars with items on each day of a range, for the year view's dots. */
export function dayMarkers<T extends PlannerItem>(
  entries: readonly PlannerEntry<T>[],
  start: Temporal.PlainDate,
  end: Temporal.PlainDate,
  timeZone: string
): Map<string, { count: number; calendars: (PlannerCalendar | undefined)[] }> {
  const markers = new Map<string, { count: number; calendars: (PlannerCalendar | undefined)[] }>();
  for (const entry of entries) {
    const days = spanDays(entry.span, timeZone);
    const from = Temporal.PlainDate.compare(days.start, start) > 0 ? days.start : start;
    const to = Temporal.PlainDate.compare(days.end, end) < 0 ? days.end : end;
    const length = dayDiff(from, to);
    for (let offset = 0; offset < length; offset++) {
      const key = from.add({ days: offset }).toString();
      let marker = markers.get(key);
      if (!marker) {
        marker = { count: 0, calendars: [] };
        markers.set(key, marker);
      }
      marker.count++;
      if (!marker.calendars.includes(entry.calendar)) {
        marker.calendars.push(entry.calendar);
      }
    }
  }
  return markers;
}
