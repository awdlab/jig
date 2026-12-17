import { Component, signal } from '@angular/core';
import {
  JigPlanner,
  JigPlannerHeader,
  applyPlannerEdit,
  type PlannerItemActionEvent,
  type PlannerItemMovedEvent,
  type PlannerTask,
} from '@awdlab/jig/planner';

import { sampleCalendars } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-tasks',
  template: `
    <jig-planner-header [planner]="planner" [views]="['week', 'month']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      [items]="tasks()"
      [calendars]="calendars"
      (itemActionTriggered)="onAction($event)"
      (itemMoved)="onMoved($event)"
      (itemResized)="onMoved($event)"
    />
  `,
  host: { class: 'flex h-[560px] w-full flex-col gap-2' },
})
export class Demo_Planner_Tasks {
  protected readonly calendars = sampleCalendars;
  protected readonly tasks = signal<PlannerTask[]>(createTasks());

  protected onAction(event: PlannerItemActionEvent<PlannerTask>): void {
    if (event.action !== 'toggle') return;
    this.tasks.update(tasks =>
      tasks.map(task => (task.id === event.item.id ? { ...task, done: !task.done } : task))
    );
  }

  protected onMoved(event: { item: PlannerTask; span: PlannerItemMovedEvent['span'] }): void {
    this.tasks.update(tasks => applyPlannerEdit(tasks, event));
  }
}

function createTasks(): PlannerTask[] {
  const timeZone = Temporal.Now.timeZoneId();
  const today = Temporal.Now.plainDateISO(timeZone);
  const at = (days: number, time: string) =>
    today.add({ days }).toZonedDateTime({ timeZone, plainTime: Temporal.PlainTime.from(time) });
  return [
    { id: 't1', type: 'task', calendarId: 'me', title: 'Renew passport', due: today },
    {
      id: 't2',
      type: 'task',
      calendarId: 'work',
      title: 'Send invoice',
      due: at(0, '16:00'),
    },
    {
      id: 't3',
      type: 'task',
      calendarId: 'work',
      title: 'Prepare slides',
      start: at(1, '09:00'),
      due: at(1, '11:30'),
    },
    {
      id: 't4',
      type: 'task',
      calendarId: 'family',
      title: 'Plan holiday',
      start: today.add({ days: 2 }),
      due: today.add({ days: 3 }),
    },
    {
      id: 't5',
      type: 'task',
      calendarId: 'me',
      title: 'Water plants',
      due: today.subtract({ days: 1 }),
      done: true,
    },
  ];
}
