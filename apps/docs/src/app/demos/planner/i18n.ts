import { Component } from '@angular/core';
import { JigPlanner, JigPlannerHeader, providePlannerTranslations } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-i18n',
  providers: [providePlannerTranslations({ de: { more: '+{count} mehr' } })],
  template: `
    <jig-planner-header [planner]="planner" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="month"
      locale="de-DE"
      timeZone="Europe/Berlin"
      [maxMonthItems]="2"
      [items]="items"
      [calendars]="calendars"
    />
  `,
  host: { class: 'flex h-[600px] w-full flex-col gap-2' },
})
export class Demo_Planner_I18n {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
}
