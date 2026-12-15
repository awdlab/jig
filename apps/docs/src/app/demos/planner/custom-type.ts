import { Component, signal } from '@angular/core';
import {
  JigPlanner,
  JigPlannerHeader,
  JigPlannerItemType,
  applyPlannerEdit,
  type PlannerCalendar,
  type PlannerItem,
  type PlannerItemMovedEvent,
  type PlannerItemResizedEvent,
  type PlannerItemType,
} from '@awdlab/jig-planner';

/** A room booking: a custom item type with its own fields. */
interface Booking extends PlannerItem {
  type: 'booking';
  date: Temporal.PlainDate;
  from: Temporal.PlainTime;
  to: Temporal.PlainTime;
  host: string;
  tentative?: boolean;
}

const timeZone = () => Temporal.Now.timeZoneId();

const bookingType: PlannerItemType<Booking> = {
  type: 'booking',
  span: booking => ({
    allDay: false,
    start: booking.date.toZonedDateTime({ timeZone: timeZone(), plainTime: booking.from }),
    end: booking.date.toZonedDateTime({ timeZone: timeZone(), plainTime: booking.to }),
  }),
  convertible: false,
  movable: booking => !booking.tentative,
  apply: (booking, span, calendarId) =>
    'point' in span || span.allDay
      ? booking
      : {
          ...booking,
          calendarId,
          date: span.start.toPlainDate(),
          from: span.start.toPlainTime(),
          to: span.end.toPlainTime(),
        },
  label: (booking, { calendar, timeLabel }) =>
    `${booking.title}, ${calendar?.name}, ${timeLabel}, hosted by ${booking.host}`,
};

@Component({
  imports: [JigPlanner, JigPlannerHeader, JigPlannerItemType],
  selector: 'jig-demo-planner-custom-type',
  template: `
    <jig-planner-header [planner]="planner" [views]="['day', 'week']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="day"
      layout="columns"
      dayStart="08:00"
      dayEnd="18:00"
      [items]="bookings()"
      [calendars]="rooms"
      [itemTypes]="[bookingType]"
      (itemMoved)="onEdit($event)"
      (itemResized)="onEdit($event)"
    >
      <ng-template jigPlannerItemType="booking" let-item let-time="timeLabel">
        <div class="flex h-full flex-col overflow-hidden px-1.5 py-0.5 text-xs leading-tight">
          <strong class="truncate">{{ item.title }}</strong>
          <span class="truncate opacity-80">{{ time }}</span>
          <span class="truncate opacity-80">
            {{ asBooking(item).host }}{{ asBooking(item).tentative ? ' · tentative' : '' }}
          </span>
        </div>
      </ng-template>
    </jig-planner>
  `,
  host: { class: 'flex h-[560px] w-full flex-col gap-2' },
})
export class Demo_Planner_CustomType {
  protected readonly bookingType: PlannerItemType = bookingType;
  protected readonly rooms: PlannerCalendar[] = [
    { id: 'atlas', name: 'Atlas', color: 'info' },
    { id: 'borealis', name: 'Borealis', color: 'secondary' },
    { id: 'cosmos', name: 'Cosmos', color: 'warning' },
  ];
  protected readonly bookings = signal<Booking[]>(createBookings());

  protected asBooking(item: PlannerItem): Booking {
    return item as Booking;
  }

  protected onEdit(event: PlannerItemMovedEvent<Booking> | PlannerItemResizedEvent<Booking>): void {
    this.bookings.update(bookings => applyPlannerEdit(bookings, event, [this.bookingType]));
  }
}

function createBookings(): Booking[] {
  const date = Temporal.Now.plainDateISO();
  const time = (value: string) => Temporal.PlainTime.from(value);
  return [
    {
      id: 'b1',
      type: 'booking',
      calendarId: 'atlas',
      title: 'Quarterly review',
      host: 'Sam',
      date,
      from: time('09:00'),
      to: time('10:30'),
    },
    {
      id: 'b2',
      type: 'booking',
      calendarId: 'borealis',
      title: 'Interview',
      host: 'Kim',
      date,
      from: time('10:00'),
      to: time('11:00'),
    },
    {
      id: 'b3',
      type: 'booking',
      calendarId: 'cosmos',
      title: 'Team lunch',
      host: 'Alex',
      date,
      from: time('12:00'),
      to: time('13:30'),
      tentative: true,
    },
    {
      id: 'b4',
      type: 'booking',
      calendarId: 'atlas',
      title: 'Customer call',
      host: 'Robin',
      date,
      from: time('14:00'),
      to: time('15:00'),
    },
  ];
}
