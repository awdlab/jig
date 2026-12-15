import type { PlannerCalendar, PlannerEvent, PlannerTask } from '@awdlab/jig-planner';

/** The calendars of a small household that also plans work, shared by the planner demos. */
export const sampleCalendars: PlannerCalendar[] = [
  { id: 'work', name: 'Work', color: 'primary' },
  { id: 'family', name: 'Family', color: '#e8590c' },
  { id: 'me', name: 'Personal', color: 'success' },
];

/** Sample events and tasks around the current week; call it inside a component, never at import time. */
export function sampleItems(): (PlannerEvent | PlannerTask)[] {
  const timeZone = Temporal.Now.timeZoneId();
  const monday = startOfWeek(Temporal.Now.plainDateISO(timeZone));
  const day = (offset: number) => monday.add({ days: offset });
  const at = (offset: number, time: string) =>
    day(offset).toZonedDateTime({ timeZone, plainTime: Temporal.PlainTime.from(time) });

  return [
    {
      id: 'standup',
      type: 'event',
      calendarId: 'work',
      title: 'Standup',
      start: at(0, '09:00'),
      end: at(0, '09:15'),
    },
    {
      id: 'review',
      type: 'event',
      calendarId: 'work',
      title: 'Design review',
      location: 'Room 4',
      start: at(0, '10:00'),
      end: at(0, '11:30'),
    },
    {
      id: 'dentist',
      type: 'event',
      calendarId: 'family',
      title: 'Dentist',
      start: at(0, '10:30'),
      end: at(0, '11:15'),
    },
    {
      id: 'planning',
      type: 'event',
      calendarId: 'work',
      title: 'Sprint planning',
      start: at(1, '13:00'),
      end: at(1, '15:00'),
    },
    {
      id: 'report',
      type: 'task',
      calendarId: 'me',
      title: 'Submit report',
      due: at(1, '17:00'),
    },
    {
      id: 'release',
      type: 'event',
      calendarId: 'work',
      title: 'Release',
      start: day(1),
    },
    {
      id: 'rent',
      type: 'task',
      calendarId: 'me',
      title: 'Pay rent',
      due: day(1),
    },
    {
      id: 'workshop',
      type: 'event',
      calendarId: 'work',
      title: 'Workshop',
      start: at(2, '14:00'),
      end: at(2, '16:30'),
    },
    {
      id: 'one-on-one',
      type: 'event',
      calendarId: 'work',
      title: '1:1 Alex',
      start: at(2, '14:00'),
      end: at(2, '14:30'),
    },
    {
      id: 'gym',
      type: 'event',
      calendarId: 'me',
      title: 'Gym',
      start: at(2, '18:00'),
      end: at(2, '19:00'),
    },
    {
      id: 'presents',
      type: 'task',
      calendarId: 'family',
      title: 'Buy presents',
      due: day(2),
      done: true,
    },
    {
      id: 'retro',
      type: 'event',
      calendarId: 'work',
      title: 'Retro',
      start: at(3, '11:00'),
      end: at(3, '12:00'),
    },
    {
      id: 'trip',
      type: 'event',
      calendarId: 'family',
      title: 'Ski trip',
      start: day(4),
      end: day(7),
    },
    {
      id: 'spec',
      type: 'task',
      calendarId: 'work',
      title: 'Write spec',
      start: at(4, '09:00'),
      due: at(4, '12:00'),
    },
    {
      id: 'dinner',
      type: 'event',
      calendarId: 'family',
      title: 'Dinner with grandma',
      start: at(4, '19:00'),
      end: at(4, '21:00'),
    },
    {
      id: 'offsite',
      type: 'event',
      calendarId: 'work',
      title: 'Offsite',
      start: day(9),
      end: day(11),
    },
    {
      id: 'concert',
      type: 'event',
      calendarId: 'me',
      title: 'Concert',
      location: 'Philharmonie',
      start: at(10, '20:00'),
      end: at(10, '22:30'),
    },
    {
      id: 'school',
      type: 'event',
      calendarId: 'family',
      title: 'School play',
      start: at(-3, '18:00'),
      end: at(-3, '19:30'),
    },
  ];
}

function startOfWeek(date: Temporal.PlainDate): Temporal.PlainDate {
  return date.subtract({ days: date.dayOfWeek - 1 });
}
