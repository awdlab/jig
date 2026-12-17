import { computed, inject, type Signal } from '@angular/core';
import { I18n, registerTranslationNamespace } from '@awdlab/jig/i18n';

declare module '@awdlab/jig/i18n' {
  interface JigTranslationNamespaces {
    planner: PlannerTranslations;
  }
}

/** The planner's own interface strings; dates and times come from `Intl`. */
export interface PlannerTranslations {
  allDay: string;
  /** `{{ count }}` is replaced with the number of hidden items. */
  more: string;
  today: string;
  previous: string;
  next: string;
  views: { day: string; week: string; month: string; year: string; agenda: string };
  /** Shown by the agenda view when no items fall in its range. */
  noItems: string;
  /** Accessible name of the header's view switch. */
  viewSwitch: string;
  untitled: string;
  /** Accessible name of a selectable slot range; `{{ range }}` is the time range. */
  newItem: string;
  /** Announced after a keyboard move; `{{ title }}` and `{{ range }}` are replaced. */
  moved: string;
  /** Announced after a keyboard resize; `{{ title }}` and `{{ range }}` are replaced. */
  resized: string;
  /** Announced while a keyboard edit is previewed; `{{ title }}` and `{{ range }}` are replaced. */
  preview: string;
  /** Announced when a previewed keyboard edit is dropped with Escape. */
  editCancelled: string;
  /** Announced when a guard rejects a keyboard edit; `{{ title }}` is replaced. */
  notAllowed: string;
  /** Accessible name of the view region; `{{ range }}` is the visible range. */
  region: string;
  /** Suffix of the accessible name of a completed task. */
  done: string;
  /** The number of items on a day in the year view, by plural category; `{{ count }}` is replaced. */
  itemCount: { one: string; other: string };
  /** The accessible name of a week number in the month view (`weekNumbers`); `{{ week }}` is replaced. */
  weekNumber: string;
}

export const plannerEn: PlannerTranslations = {
  allDay: 'All day',
  more: '+{{ count }} more',
  today: 'Today',
  previous: 'Previous',
  next: 'Next',
  views: { day: 'Day', week: 'Week', month: 'Month', year: 'Year', agenda: 'Agenda' },
  noItems: 'Nothing planned',
  viewSwitch: 'View',
  untitled: '(No title)',
  newItem: 'New item, {{ range }}',
  moved: '{{ title }} moved to {{ range }}',
  resized: '{{ title }} now {{ range }}',
  preview: '{{ title }} to {{ range }}. Press Enter to confirm, Escape to cancel',
  editCancelled: 'Change cancelled',
  notAllowed: '{{ title }} can not be placed there',
  region: 'Planner, {{ range }}',
  done: 'done',
  itemCount: { one: '{{ count }} item', other: '{{ count }} items' },
  weekNumber: 'Week {{ week }}',
};

export const plannerDe: PlannerTranslations = {
  allDay: 'Ganztägig',
  more: '+{{ count }} weitere',
  today: 'Heute',
  previous: 'Zurück',
  next: 'Weiter',
  views: { day: 'Tag', week: 'Woche', month: 'Monat', year: 'Jahr', agenda: 'Terminliste' },
  noItems: 'Nichts geplant',
  viewSwitch: 'Ansicht',
  untitled: '(Ohne Titel)',
  newItem: 'Neuer Eintrag, {{ range }}',
  moved: '{{ title }} verschoben auf {{ range }}',
  resized: '{{ title }} jetzt {{ range }}',
  preview: '{{ title }} nach {{ range }}. Enter zum Bestätigen, Escape zum Abbrechen',
  editCancelled: 'Änderung verworfen',
  notAllowed: '{{ title }} kann dort nicht platziert werden',
  region: 'Planer, {{ range }}',
  done: 'erledigt',
  itemCount: { one: '{{ count }} Eintrag', other: '{{ count }} Einträge' },
  weekNumber: 'Kalenderwoche {{ week }}',
};

const PLANNER_LANGUAGES = {
  en: () => Promise.resolve(plannerEn),
  de: () => Promise.resolve(plannerDe),
};

/**
 * The planner strings in the active jig language, registered under the `planner` key. English
 * stands in until the language has loaded.
 */
export function injectPlannerTranslations(): Signal<PlannerTranslations> {
  registerTranslationNamespace('planner', PLANNER_LANGUAGES);
  const strings = inject(I18n, { optional: true })?.namespace('planner');
  return computed(() => strings?.() ?? plannerEn);
}

/** Replaces `{{ name }}` placeholders. */
export function interpolate(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}
