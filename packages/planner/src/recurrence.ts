import { isDevMode } from '@angular/core';
import { expandRecurrence, type RecurrenceRule } from '@awdlab/jig/recurrence-input';

import { isPlainDate, isZonedDateTime, startOfDay } from './temporal';

import type { PlannerFeature } from './features';
import type { PlannerItem, PlannerOccurrence, PlannerRangeContext, PlannerTime } from './types';

/** Options of {@link withRecurrence}. */
export interface PlannerRecurrenceOptions {
  /** The recurrence rule of an item, e.g. parsed from its RRULE with `parseRRule`; unset for a single item. */
  ruleOf(item: PlannerItem): RecurrenceRule | undefined;
  /** Occurrences to leave out: a `ZonedDateTime` by instant, a `PlainDate` every occurrence on that day (in the rule's zone). */
  excluded?(item: PlannerItem): readonly PlannerTime[];
}

/** The item fields shifted to each occurrence: `start`/`end` of events, `due`/`start` of tasks. */
const SHIFTED_FIELDS = ['start', 'end', 'due'] as const;

/** Whether `item` is a copy {@link withRecurrence} expanded from a recurring master. */
export function isPlannerOccurrence<T extends PlannerItem>(item: T): item is T & PlannerOccurrence {
  return typeof (item as Partial<PlannerOccurrence>).occurrenceOf === 'string';
}

/** Matches an exclusion: a `ZonedDateTime` by instant, a `PlainDate` by day. */
const timeKey = (time: PlannerTime) =>
  isPlainDate(time) ? time.toString() : `${time.epochNanoseconds}n`;
const dayIn = (time: PlannerTime, timeZone: string) =>
  isPlainDate(time) ? time : time.withTimeZone(timeZone).toPlainDate();

/**
 * Expands every item with a rule into one copy per occurrence overlapping the visible range. Only
 * `start`, `end` and `due` are shifted; each copy keeps the item's duration and wall-clock time, gets
 * the id `${id}::${occurrenceStart}` and carries {@link PlannerOccurrence}. Times a DST change skips
 * resolve forward, a repeated hour stays two distinct occurrences, and an invalid rule or one
 * without `freq` shows the item once.
 */
export function withRecurrence(options: PlannerRecurrenceOptions): PlannerFeature {
  const warned = new Set<string>();
  return {
    id: 'recurrence',
    transformItems: (items, context) =>
      items.flatMap(item => {
        try {
          const rule = options.ruleOf(item);
          return rule?.freq
            ? occurrences(item, rule, options.excluded?.(item) ?? [], context)
            : [item];
        } catch (error) {
          if (
            isDevMode() &&
            (error as Error | undefined)?.name !== 'JigError' &&
            !warned.has(item.id)
          ) {
            warned.add(item.id);
            console.warn(`[jig-planner] Recurrence of item "${item.id}" failed.`, error);
          }
          return [item];
        }
      }),
  };
}

function occurrences(
  item: PlannerItem,
  rule: RecurrenceRule,
  excluded: readonly PlannerTime[],
  context: PlannerRangeContext
): (PlannerItem & PlannerOccurrence)[] {
  const fields = item as unknown as Record<string, unknown>;
  const offsets = SHIFTED_FIELDS.map(key => fields[key])
    .filter((value): value is PlannerTime => isPlainDate(value) || isZonedDateTime(value))
    .map(time => dayIn(rule.start, context.timeZone).until(dayIn(time, context.timeZone)).days);
  // Widens the range so an occurrence whose span reaches into it is emitted, whichever field the rule anchors.
  const from = context.start.subtract({ days: Math.max(0, ...offsets) });
  const to = context.end.add({ days: Math.max(0, ...offsets.map(offset => -offset)) });
  const range = isPlainDate(rule.start)
    ? { from, to }
    : { from: startOfDay(from, context.timeZone), to: startOfDay(to, context.timeZone) };

  const skipped = new Set(excluded.map(timeKey));
  const anchor = rule.start;
  return expandRecurrence(rule, range)
    .filter(
      start =>
        !skipped.has(timeKey(start)) &&
        !skipped.has(timeKey(isPlainDate(start) ? start : start.toPlainDate()))
    )
    .map(start => {
      const days = dayIn(anchor, context.timeZone).until(dayIn(start, context.timeZone)).days;
      const copy: Record<string, unknown> = {
        ...item,
        id: `${item.id}::${start.toString()}`,
        occurrenceOf: item.id,
        occurrenceStart: start,
      };
      for (const key of SHIFTED_FIELDS) {
        const value = fields[key];
        if (isPlainDate(value)) {
          copy[key] = value.add({ days });
        } else if (isZonedDateTime(value)) {
          copy[key] =
            isZonedDateTime(anchor) && isZonedDateTime(start)
              ? start
                  .withTimeZone(value.timeZoneId)
                  .add(anchor.withTimeZone(value.timeZoneId).until(value, { largestUnit: 'days' }))
              : value.add({ days });
        }
      }
      return copy as unknown as PlannerItem & PlannerOccurrence;
    });
}
