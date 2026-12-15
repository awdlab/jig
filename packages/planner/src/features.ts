import { InjectionToken, type Provider } from '@angular/core';

import { ISO_WEEKDAY, atMinute, daysBetween, timeMinutes } from './temporal';

import type { PlannerItemType } from './item-types';
import type { PlannerDecoration, PlannerEdit, PlannerItem, PlannerRangeContext } from './types';
import type { WeekDay } from '@awdlab/jig/calendar';

/**
 * Extends a planner without changing its core. Every hook is optional and must be pure: the
 * planner calls them inside computations whenever the inputs or the visible range change.
 */
export interface PlannerFeature {
  /** Identifies the feature in dev-mode messages. */
  id: string;
  /** Rewrites the items before layout, e.g. expanding recurring items; runs in registration order. */
  transformItems?(
    items: readonly PlannerItem[],
    context: PlannerRangeContext
  ): readonly PlannerItem[];
  /** Adjusts a proposed edit, or vetoes it with `null`; runs during the preview and before emitting. */
  guardEdit?(edit: PlannerEdit, context: PlannerRangeContext): PlannerEdit | null;
  /** Background bands for the visible range, such as working hours. */
  decorations?(context: PlannerRangeContext): readonly PlannerDecoration[];
  /** Item types the feature brings along. */
  itemTypes?: readonly PlannerItemType[];
}

/** The features provided through dependency injection, one array per `providePlanner` call. */
export const PLANNER_FEATURES = new InjectionToken<readonly (readonly PlannerFeature[])[]>(
  'PLANNER_FEATURES'
);

/**
 * Registers planner features for every planner in the injector's scope. Can be called more than
 * once; features from all calls are combined in order.
 *
 * @example providePlanner(withWorkingHours({ start: '08:00', end: '17:00' }))
 */
export function providePlanner(...features: PlannerFeature[]): Provider[] {
  return [{ provide: PLANNER_FEATURES, multi: true, useValue: features }];
}

/** Registers item types for every planner in the injector's scope; a type name registered again replaces the earlier one. */
export function providePlannerItemTypes(...itemTypes: PlannerItemType[]): Provider[] {
  return providePlanner({ id: 'item-types', itemTypes });
}

/** Options of {@link withWorkingHours}. */
export interface PlannerWorkingHoursOptions {
  /** @default '09:00' */
  start?: Temporal.PlainTime | string;
  /** @default '17:00' */
  end?: Temporal.PlainTime | string;
  /** The working days. @default ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] */
  days?: readonly WeekDay[];
  /** Limits the hours to one calendar's column; unset applies to every column. */
  calendarId?: string;
}

/**
 * Highlights working hours in the day and week views: the time outside them is shaded.
 * Add it once per calendar with `calendarId` for per-person hours in the `columns` layout.
 */
export function withWorkingHours(options: PlannerWorkingHoursOptions = {}): PlannerFeature {
  const startMinute = timeMinutes(options.start ?? '09:00');
  const endMinute = timeMinutes(options.end ?? '17:00');
  const days = new Set(
    (options.days ?? ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']).map(
      day => ISO_WEEKDAY[day]
    )
  );
  return {
    id: 'working-hours',
    decorations: context => {
      if (context.view !== 'day' && context.view !== 'week') return [];
      return daysBetween(context.start, context.end)
        .filter(day => days.has(day.dayOfWeek))
        .map(day => ({
          kind: 'working-hours',
          calendarId: options.calendarId,
          span: {
            allDay: false,
            start: atMinute(day, startMinute, context.timeZone),
            end: atMinute(day, endMinute, context.timeZone),
          },
        }));
    },
  };
}

/**
 * Vetoes every edit that touches one of the given calendars: their items can't be moved or
 * resized, nothing can be moved into them and no range can be selected in their columns.
 */
export function withReadonlyCalendars(calendarIds: readonly string[]): PlannerFeature {
  const readonly = new Set(calendarIds);
  return {
    id: 'readonly-calendars',
    guardEdit: edit =>
      (edit.item && readonly.has(edit.item.calendarId)) ||
      (edit.calendarId !== undefined && readonly.has(edit.calendarId))
        ? null
        : edit,
  };
}
