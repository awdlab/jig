import { Component, inject } from '@angular/core';
import { extendTranslationNamespace, I18n, JIG_I18N_OPTIONS } from '@awdlab/jig/i18n';
import { JigSelectButton } from '@awdlab/jig/select-button';
import { JigPlanner, JigPlannerHeader } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

extendTranslationNamespace('planner', { de: async () => ({ more: '+{{ count }} mehr' }) });

@Component({
  imports: [JigPlanner, JigPlannerHeader, JigSelectButton],
  selector: 'jig-demo-planner-i18n',
  // A local I18n, so switching language here leaves the rest of the page alone.
  providers: [
    I18n,
    { provide: JIG_I18N_OPTIONS, useValue: { language: 'de', syncDocumentLang: false } },
  ],
  template: `
    <jig-select-button
      label="Language"
      [options]="languages"
      [value]="i18n.language()"
      (valueChange)="i18n.setLanguage($event)"
    />
    <jig-planner-header [planner]="planner" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="month"
      timeZone="Europe/Berlin"
      [locale]="i18n.language() === 'de' ? 'de-DE' : 'en-US'"
      [maxMonthItems]="2"
      [items]="items"
      [calendars]="calendars"
    />
  `,
  host: {
    class:
      'flex h-[640px] w-full flex-col items-start gap-2 [&>jig-planner]:self-stretch [&>jig-planner-header]:self-stretch',
  },
})
export class Demo_Planner_I18n {
  protected readonly i18n = inject(I18n);
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
  protected readonly languages = [
    { label: 'Deutsch', value: 'de' },
    { label: 'English', value: 'en' },
  ];
}
