import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  numberAttribute,
  ApplicationRef,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  isDevMode,
  linkedSignal,
  model,
  output,
  type Signal,
  signal,
  untracked,
  viewChild,
  viewChildren,
  type WritableSignal,
} from '@angular/core';
import {
  elementSizeSignal,
  elementsSizesSignal,
  isRtl,
  JigTemplate,
  Platform,
} from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigAutofocus } from '@awdlab/jig/directives';
import { I18n } from '@awdlab/jig/i18n';
import { JigPopover } from '@awdlab/jig/popover';
import { JigSwipeView, type SwipeViewContentType } from '@awdlab/jig/swipe-view';
import {
  PLANNER_PALETTE_COLORS,
  plannerControlTemplate,
} from '@awdlab/jig-themes/templates/planner';

import { JigPlannerData } from './data-attributes';
import { JigPlannerItemType } from './item-type-template';
import { PlannerTemplates } from './planner-templates';
import { PLANNER_FEATURES, type PlannerFeature } from '../features';
import {
  formatDate,
  formatDayParts,
  formatHour,
  formatRangeTitle,
  formatSpan,
  formatSpanDays,
  formatSpanTime,
  formatTime,
} from '../format';
import { BUILT_IN_ITEM_TYPES, itemFlag, keyCombination, type PlannerItemType } from '../item-types';
import {
  dayMarkers,
  isAllDayEntry,
  isDoneEntry,
  laneDays,
  layoutLanes,
  layoutTimeGrid,
  limitLanes,
  type LaneBar,
  type PlannerColumn,
  type PlannerEntry,
  type TimedBox,
} from '../layout';
import {
  dayDiff,
  daysBetween,
  daysOverlap,
  durationMinutes,
  inZoneOf,
  ISO_WEEKDAY,
  MINUTES_PER_DAY,
  minuteOfDay,
  pageAnchor,
  pageIndex,
  shiftSpanDays,
  spanDays,
  spansEqual,
  startOfWeek,
  stepAnchor,
  temporalEquals,
  timeMinutes,
  viewRange,
  wallClock,
  type AgendaPages,
} from '../temporal';

import type {
  PlannerCalendar,
  PlannerDecoration,
  PlannerEdit,
  PlannerEvent,
  PlannerItem,
  PlannerItemActionEvent,
  PlannerItemContext,
  PlannerItemEvent,
  PlannerItemMovedEvent,
  PlannerItemResizedEvent,
  PlannerLayout,
  PlannerTimeFormat,
  PlannerPlacement,
  PlannerRangeContext,
  PlannerRangeSpan,
  PlannerSlotEvent,
  PlannerExternalDropEvent,
  PlannerSpan,
  PlannerSwipe,
  PlannerTask,
  PlannerView,
} from '../types';
import type { WeekDay } from '@awdlab/jig/calendar';

/** Where the pointer or keyboard focus is, in grid terms. */
type Hit =
  | { area: 'time'; column: number; minute: number }
  | { area: 'all-day'; column: number }
  | { area: 'month'; week: number; column: number };

type DragMode = 'move' | 'resize-start' | 'resize-end' | 'create';

interface DragState<T extends PlannerItem> {
  mode: DragMode;
  entry: PlannerEntry<T> | null;
  origin: Hit;
  current: Hit;
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  started: boolean;
  /** Minutes between the grab point and the start of a timed item. */
  grabMinutes: number;
}

/** A rendered item: its entry, where it is drawn and everything its template and host need. */
export interface PlannerItemView<T extends PlannerItem = PlannerItem> {
  key: string;
  entry: PlannerEntry<T>;
  placement: PlannerPlacement;
  context: PlannerItemContext<T>;
  label: string;
  /** The ids of the hidden instructions for what the user may do with the item. */
  describedBy: string | null;
  /** The shortcuts of the type's `keyActions`, as `aria-keyshortcuts` lists them. */
  keyShortcuts: string | null;
  classes: string;
  color: string | null;
  state: Record<string, string | boolean>;
  movable: boolean;
  resizable: boolean;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

interface AgendaDayView<T extends PlannerItem> {
  key: string;
  date: Temporal.PlainDate;
  parts: ReturnType<typeof formatDayParts>;
  today: boolean;
  rows: { key: string; time: string; view: PlannerItemView<T> }[];
}

interface TimedItemView<T extends PlannerItem> extends PlannerItemView<T> {
  box: TimedBox<T>;
}

interface BarItemView<T extends PlannerItem> extends PlannerItemView<T> {
  bar: LaneBar<T>;
}

interface DecorationView {
  key: string;
  decoration: PlannerDecoration;
  top: number;
  height: number;
}

interface TimeColumnView<T extends PlannerItem> {
  key: string;
  index: number;
  column: PlannerColumn;
  calendar: PlannerCalendar | undefined;
  today: boolean;
  /** Whether this column starts a new day, in the columns layout. */
  dayStart: boolean;
  items: TimedItemView<T>[];
  decorations: DecorationView[];
}

interface DayHeaderView {
  key: string;
  date: Temporal.PlainDate;
  today: boolean;
  weekday: string;
  dayNumber: string;
  label: string;
  /** The first grid column (1-based, after the gutter) and how many it spans. */
  gridColumn: string;
  calendars: { calendar: PlannerCalendar; classes: string; color: string | null }[];
}

interface MonthDayView {
  key: string;
  date: Temporal.PlainDate;
  column: number;
  today: boolean;
  otherMonth: boolean;
  dayNumber: string;
  label: string;
  hidden: number;
}

interface MonthWeekView<T extends PlannerItem> {
  key: string;
  index: number;
  /** The ISO week of the row's Monday, and its accessible name. */
  weekNumber: number;
  weekNumberLabel: string;
  days: MonthDayView[];
  bars: BarItemView<T>[];
  lanes: number;
}

interface YearDayView {
  key: string;
  date: Temporal.PlainDate | null;
  dayNumber: string;
  today: boolean;
  label: string;
  count: number;
  dots: { key: string; classes: string; color: string | null }[];
  /** Whether more calendars have items that day than dots are shown. */
  overflow: boolean;
}

interface YearMonthView {
  key: string;
  date: Temporal.PlainDate;
  title: string;
  weeks: { key: number; days: YearDayView[] }[];
}

interface DayRange {
  start: Temporal.PlainDate;
  end: Temporal.PlainDate;
}

/** What a page shows of its items, per view; only the parts its view reads are computed. */
interface PaneItems<T extends PlannerItem> {
  timeColumns: Signal<TimeColumnView<T>[]>;
  allDay: Signal<{ bars: BarItemView<T>[]; hidden: number[]; lanes: number }>;
  weeks: Signal<MonthWeekView<T>[]>;
  agenda: Signal<AgendaDayView<T>[]>;
  yearMonths: Signal<YearMonthView[]>;
}

/** One page of a view: a day, week, month, year or agenda length. */
interface Pane<T extends PlannerItem> {
  entries: Signal<PlannerEntry<T>[]>;
  columns: Signal<PlannerColumn[]>;
  dayHeaders: Signal<DayHeaderView[]>;
  columnLabels: Signal<string[]>;
  slotLabels: Signal<(column: number, minute: number) => string>;
  items: PaneItems<T>;
  /** The page without its items. */
  noItems: PaneItems<T>;
  /** The rows that fit a week of this month. */
  fitLanes: WritableSignal<number>;
}

let plannerSeq = 0;
const PALETTE = new Set<string>(PLANNER_PALETTE_COLORS);
/** How many pages away a page's items and layout stay computed. */
const PANES_KEPT = 12;
const LONG_PRESS_MS = 400;
const DRAG_THRESHOLD = 4;
const TOUCH_SLOP = 8;
const LINGER_MS = 1500;
const EDGE_SCROLL_ZONE = 40;
const EDGE_SCROLL_SPEED = 14;

/**
 * A day, week, month, year and agenda planner for events, tasks and custom item types. It lays out the
 * items it is given and reports what the user does with them; it never changes the items itself.
 *
 * @category control
 */
@Component({
  selector: 'jig-planner',
  templateUrl: './planner.html',
  imports: [
    NgTemplateOutlet,
    JigPt,
    JigPopover,
    JigAutofocus,
    JigPlannerItemType,
    JigPlannerData,
    JigSwipeView,
    JigTemplate,
  ],
  providers: [provideSelf(JigPlanner)],
  host: {
    '[attr.data-view]': 'view()',
    '[attr.data-layout]': 'layout()',
    '[attr.data-dragging]': 'draggingMode()',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-swiping]': 'swiping() ? "" : null',
    '[attr.data-swipe]': 'canSwipe() ? swipe() : null',
    '(pointerdown)': 'onPointerDown($event)',
    '(focusout)': 'onFocusOut($event)',
    '(dragover)': 'onExternalDragOver($event)',
    '(drop)': 'onExternalDrop($event)',
  },
})
export class JigPlanner<T extends PlannerItem = PlannerItem> extends PlannerTemplates<T> {
  /** The items to show, already expanded; recurrence and similar transforms belong upstream or in a feature. */
  public readonly items = input<readonly T[]>([]);
  /** The calendars items belong to; hidden ones keep their items out of every view. */
  public readonly calendars = input<readonly PlannerCalendar[]>([]);
  /**
   * The visible view.
   * @default week
   */
  public readonly view = model<PlannerView>('week');
  /** The date the view is anchored on; unset shows today. Set it when rendering on the server, whose clock may differ from the user's. */
  public readonly date = model<Temporal.PlainDate | undefined>(undefined);
  /** The time zone timed items are shown in; defaults to the browser's (the server's when rendering on the server). */
  public readonly timeZone = input<string | undefined>(undefined);
  /** The locale of dates and times; defaults to the active jig language. */
  public readonly locale = input<string | undefined>(undefined);
  /**
   * How times are written, on top of the locale's style: `{ hour: '2-digit' }` for `09:00` where the locale writes `9:00`,
   * `{ hourCycle: 'h23' }` for a 24-hour clock. Applies to the gutter's hours and to every item's times.
   * @default {} (the locale's own style)
   */
  public readonly timeFormat = input<PlannerTimeFormat>({});
  /**
   * The first day of the week in the week, month and year views.
   * @default monday
   */
  public readonly firstDayOfWeek = input<WeekDay>('monday');
  /** Weekdays left out of the week and month views, e.g. `['saturday', 'sunday']` for a work week. */
  public readonly hiddenDays = input<readonly WeekDay[]>([]);
  /**
   * `columns` gives every visible calendar its own column in the day and week views.
   * @default stacked
   */
  public readonly layout = input<PlannerLayout>('stacked');
  /**
   * The height of one row of the time grid.
   * @default PT30M
   */
  public readonly slotDuration = input<Temporal.Duration | string>('PT30M');
  /**
   * The step drags and keyboard edits snap to in the time grid.
   * @default PT15M
   */
  public readonly snap = input<Temporal.Duration | string>('PT15M');
  /**
   * The first visible hour of the time grid.
   * @default 00:00
   */
  public readonly dayStart = input<Temporal.PlainTime | string>('00:00');
  /**
   * The end of the visible hours of the time grid; `'24:00'` is midnight.
   * @default 24:00
   */
  public readonly dayEnd = input<Temporal.PlainTime | string>('24:00');
  /**
   * The time scrolled into view when the day or week view opens, and when its days change before the user has scrolled.
   * @default 08:00
   */
  public readonly scrollTime = input<Temporal.PlainTime | string>('08:00');
  /**
   * Turns off moving, resizing and selecting ranges; clicks are still reported.
   * @default false
   */
  public readonly readonly = input(false, { transform: booleanAttribute });
  /**
   * Accepts HTML drag and drop from outside the planner (a task list, a file): a drop on a slot or day emits
   * `externalDropped` with the slot and the drag's `dataTransfer`. Off by default; ignored while `readonly`.
   * @default false
   */
  public readonly externalDrop = input(false, { transform: booleanAttribute });
  /**
   * Whether clicking a day header, month day or year day switches to the day view of that day.
   * @default true
   */
  public readonly drillDown = input(true, { transform: booleanAttribute });
  /**
   * Whether the day and week views show a line at the current time.
   * @default true
   */
  public readonly nowIndicator = input(true, { transform: booleanAttribute });
  /**
   * How many days the agenda view lists from `date`; paging moves by the same amount.
   * @default 30
   */
  public readonly agendaDays = input(30, {
    transform: (value: unknown) => numberAttribute(value, 30),
  });
  /** The most rows per month week, the "+N more" row included; unset fits as many as the row height allows. */
  public readonly maxMonthItems = input(undefined, { transform: optionalNumberAttribute });
  /**
   * The most rows of the all-day part of the day and week views, the "+N more" row included; `Infinity` shows them all.
   * @default 3
   */
  public readonly maxAllDayItems = input(3, {
    transform: (value: unknown) => numberAttribute(value, 3),
  });
  /**
   * Lists items their type reports as done after the open ones of a day, in the month and agenda views and the
   * "+N more" list. The day and week views keep their order.
   * @default false
   */
  public readonly doneLast = input(false, { transform: booleanAttribute });
  /**
   * Shows the ISO week number at the start of each row of the month view (the week of the row's Monday). Off by default.
   * @default false
   */
  public readonly weekNumbers = input(false, { transform: booleanAttribute });
  /**
   * Lets a sideways swipe on touch screens page every view, with the neighbouring page following the finger; `step()`
   * then slides too. `full` shows the neighbour with its items, `grid` without them until it has come to rest, which
   * is much cheaper with many items.
   * @default false
   */
  public readonly swipe = input<PlannerSwipe>(false);
  /** Features for this planner only, applied after the ones from `providePlanner`. */
  public readonly features = input<readonly PlannerFeature[]>([]);
  /** Item types for this planner only; they replace provided types of the same name. */
  public readonly itemTypes = input<readonly PlannerItemType[]>([]);
  /** The accessible name of the planner; defaults to the visible range. */
  public readonly label = input<string | undefined>(undefined);

  /** Emits the first visible day and the day after the last whenever the visible range changes. */
  public readonly visibleRangeChange = output<{
    start: Temporal.PlainDate;
    end: Temporal.PlainDate;
  }>();
  /** Emits when the user clicks or presses Enter on an empty slot or day. */
  public readonly slotClicked = output<PlannerSlotEvent>();
  /** Emits when the user drags across slots or days, usually to create an item. */
  public readonly rangeSelected = output<PlannerSlotEvent>();
  /** Emits when something dragged in from outside is dropped on a slot or day (`externalDrop`). */
  public readonly externalDropped = output<PlannerExternalDropEvent>();
  /** Emits when the user clicks or presses Enter on an item. */
  public readonly itemClicked = output<PlannerItemEvent<T>>();
  /** Emits the proposed new place of a dragged item; apply it to `items` to keep it. */
  public readonly itemMoved = output<PlannerItemMovedEvent<T>>();
  /** Emits the proposed new span of a resized item; apply it to `items` to keep it. */
  public readonly itemResized = output<PlannerItemResizedEvent<T>>();
  /** Emits when the user clicks a day header, month day or year day. */
  public readonly dayClicked = output<{ date: Temporal.PlainDate }>();
  /** Emits when an item template triggers an action, such as ticking a task. */
  public readonly itemActionTriggered = output<PlannerItemActionEvent<T>>();

  protected readonly theme = this.injectThemeTemplate(plannerControlTemplate, 'root');
  protected readonly baseId = `jig-planner-${++plannerSeq}`;

  private readonly _document = inject(DOCUMENT);
  private readonly _platform = inject(Platform);
  private readonly _i18n = inject(I18n);
  private readonly _providedFeatures = (inject(PLANNER_FEATURES, { optional: true }) ?? []).flat();
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _appRef = inject(ApplicationRef);

  private readonly _timeScrollers = viewChildren<ElementRef<HTMLElement>>('timeScroller');
  private readonly _timeHeads = viewChildren<ElementRef<HTMLElement>>('timeHead');
  private readonly _monthElements = viewChildren<ElementRef<HTMLElement>>('monthView');
  private readonly _swipeView = viewChild(JigSwipeView);
  private readonly _morePopover = viewChild<JigPopover>('morePopover');

  // ---- Settings -------------------------------------------------------------------------------

  protected readonly appliedLocale = computed(() => this.locale() ?? this._i18n.language());
  protected readonly i18n = this._i18n.translations;
  protected readonly appliedTimeZone = computed(() => this.timeZone() ?? Temporal.Now.timeZoneId());
  private readonly _firstDay = computed(() => ISO_WEEKDAY[this.firstDayOfWeek()]);
  private readonly _hidden = computed(() => new Set(this.hiddenDays().map(d => ISO_WEEKDAY[d])));
  private readonly _slotMinutes = computed(() => durationMinutes(this.slotDuration()));
  private readonly _snapMinutes = computed(() => durationMinutes(this.snap()));
  protected readonly visibleStart = computed(() =>
    Math.min(timeMinutes(this.dayStart()), MINUTES_PER_DAY - 60)
  );
  protected readonly visibleEnd = computed(() =>
    Math.max(this.visibleStart() + 60, Math.min(timeMinutes(this.dayEnd()), MINUTES_PER_DAY))
  );
  protected readonly visibleMinutes = computed(() => this.visibleEnd() - this.visibleStart());

  /** The current time, set only in the browser so server markup never depends on the server clock. */
  private readonly _now = signal<Temporal.ZonedDateTime | null>(null);
  protected readonly today = computed(
    () => this._now()?.withTimeZone(this.appliedTimeZone()).toPlainDate() ?? null,
    { equal: temporalEquals }
  );
  protected readonly anchor = computed(
    () => this.date() ?? this.today() ?? Temporal.Now.plainDateISO(this.appliedTimeZone()),
    { equal: temporalEquals }
  );
  protected readonly range = computed(
    () => viewRange(this.view(), this.anchor(), this._firstDay(), this.agendaDays()),
    { equal: rangesEqual }
  );
  protected readonly rangeTitle = computed(() =>
    formatRangeTitle(
      this.view(),
      this.anchor(),
      this.range().start,
      this.range().end,
      this.appliedLocale()
    )
  );
  protected readonly regionLabel = computed(
    () => this.label() ?? this.i18n['planner_region']({ range: this.rangeTitle() })
  );

  private readonly _visibleCalendars = computed(() =>
    this.calendars().filter(calendar => calendar.visible !== false)
  );
  private readonly _calendarMap = computed(
    () => new Map(this.calendars().map(calendar => [calendar.id, calendar]))
  );
  private readonly _features = computed(() => [...this._providedFeatures, ...this.features()]);
  private readonly _itemTypes = computed(() => {
    const map = new Map<string, PlannerItemType<T>>();
    const add = (types: readonly PlannerItemType[] | undefined) =>
      types?.forEach(t => map.set(t.type, t as unknown as PlannerItemType<T>));
    add(BUILT_IN_ITEM_TYPES);
    this._features().forEach(feature => add(feature.itemTypes));
    add(this.itemTypes());
    return map;
  });

  /** What features see of the planner's state. */
  public readonly rangeContext = computed(() => this.contextOf(this.view(), this.range()));

  private contextOf(view: PlannerView, range: DayRange): PlannerRangeContext {
    return {
      view,
      start: range.start,
      end: range.end,
      timeZone: this.appliedTimeZone(),
      calendars: this.calendars(),
    };
  }

  private readonly _warned = new Set<string>();

  /** The visible items with their type, span and calendar, after the feature transforms. */
  protected readonly entries = computed(() => this.pane().entries());

  private entriesIn(context: PlannerRangeContext): PlannerEntry<T>[] {
    let items: readonly PlannerItem[] = this.items();
    for (const feature of this._features()) {
      if (feature.transformItems) items = feature.transformItems(items, context);
    }
    const types = this._itemTypes();
    const calendars = this._calendarMap();
    const range = { start: context.start, end: context.end };
    const entries: PlannerEntry<T>[] = [];
    for (const raw of items) {
      const item = raw as T;
      const definition = types.get(item.type);
      if (!definition) {
        this.warnOnce(`type:${item.type}`, `No item type "${item.type}" is registered.`);
        continue;
      }
      const calendar = calendars.get(item.calendarId);
      if (calendar?.visible === false) continue;
      let span: PlannerSpan;
      try {
        span = definition.span(item);
      } catch (error) {
        this.warnOnce(`span:${item.id}`, `Item "${item.id}" has no valid span.`, error);
        continue;
      }
      if (!daysOverlap(spanDays(span, context.timeZone), range)) continue;
      entries.push({ item, definition, span, calendar });
    }
    return entries;
  }

  // ---- Pages ----------------------------------------------------------------------------------

  protected readonly canSwipe = computed(() => !!this.swipe());
  /** Whether the pages follow the finger or still glide to their place. */
  protected readonly swiping = computed(() => !!this._swipeView()?.moving());
  protected readonly swipeViewTypes = {} as { content: SwipeViewContentType };

  /** Where the agenda's pages start; kept while `date` moves by whole pages, so that paging has neighbours. */
  private readonly _agendaPages = linkedSignal<
    { anchor: Temporal.PlainDate; days: number },
    AgendaPages
  >({
    source: () => ({ anchor: this.anchor(), days: Math.max(1, this.agendaDays()) }),
    computation: ({ anchor, days }, previous) => {
      const known = previous?.value;
      return known?.days === days && dayDiff(known.origin, anchor) % days === 0
        ? known
        : { origin: anchor, days };
    },
  });
  /** The number of the page `date` is on, in the current view. */
  protected readonly pageIndex = computed(() =>
    pageIndex(this.view(), this.anchor(), this._firstDay(), this._agendaPages())
  );
  private readonly _panes = new Map<PlannerView, Map<number, Pane<T>>>();
  /** The page `date` is on. */
  protected readonly pane = computed(() => this.paneOf(this.pageIndex()));

  /** A page of the current view, kept while it is near the last one asked for. */
  protected paneOf(index: number): Pane<T> {
    const view = this.view();
    const panes = this._panes.get(view) ?? new Map<number, Pane<T>>();
    this._panes.set(view, panes);
    const known = panes.get(index);
    if (known) return known;
    const near = panes.values().next().value;
    const pane = this.createPane(view, index, untracked(() => near?.fitLanes()) ?? 3);
    for (const key of panes.keys()) {
      if (Math.abs(key - index) > PANES_KEPT) panes.delete(key);
    }
    panes.set(index, pane);
    return pane;
  }

  private createPane(view: PlannerView, index: number, lanes: number): Pane<T> {
    const anchor = computed(() => pageAnchor(view, index, this._firstDay(), this._agendaPages()));
    const range = computed(() => viewRange(view, anchor(), this._firstDay(), this.agendaDays()), {
      equal: rangesEqual,
    });
    const context = computed(() => this.contextOf(view, range()));
    const entries = computed(() => this.entriesIn(context()));
    const days = computed(() => this.daysOf(view, range()));
    const columns = computed(() => this.columnsOf(days()));
    const dayHeaders = computed(() => this.dayHeadersOf(days()));
    const decorations = computed(() =>
      this._features().flatMap(feature => feature.decorations?.(context()) ?? [])
    );
    const fitLanes = signal(lanes);
    const itemsOf = (shown: () => PlannerEntry<T>[]): PaneItems<T> => ({
      timeColumns: computed(() => this.timeColumnsOf(columns(), shown(), decorations())),
      allDay: computed(() => this.allDayOf(columns(), shown())),
      weeks: computed(() =>
        this.weeksOf(anchor(), range(), shown(), Math.max(1, this.maxMonthItems() ?? fitLanes()))
      ),
      agenda: computed(() => this.agendaOf(range(), shown())),
      yearMonths: computed(() => this.yearMonthsOf(range(), shown())),
    });
    return {
      entries,
      columns,
      dayHeaders,
      columnLabels: computed(() => this.columnLabelsOf(columns(), dayHeaders())),
      slotLabels: computed(() => this.slotLabelsOf(columns())),
      items: itemsOf(entries),
      noItems: itemsOf(() => []),
      fitLanes,
    };
  }

  // ---- Day and week views ---------------------------------------------------------------------

  protected readonly isTimeView = computed(() => this.view() === 'day' || this.view() === 'week');

  private daysOf(view: PlannerView, { start, end }: DayRange): Temporal.PlainDate[] {
    const all = daysBetween(start, end);
    if (view === 'day') return all;
    const hidden = this._hidden();
    const visible = all.filter(day => !hidden.has(day.dayOfWeek));
    return visible.length ? visible : all;
  }

  private readonly _columnCalendars = computed(() =>
    this.layout() === 'columns' ? this._visibleCalendars() : []
  );

  protected readonly columns = computed(() => this.pane().columns());

  /** The time-grid columns: one per day, or one per day and visible calendar. */
  private columnsOf(days: readonly Temporal.PlainDate[]): PlannerColumn[] {
    const calendars = this._columnCalendars();
    return days.flatMap(date =>
      calendars.length ? calendars.map(c => ({ date, calendarId: c.id })) : [{ date }]
    );
  }

  protected readonly columnTemplate = computed(() => {
    const calendars = this._columnCalendars().length;
    return {
      '--_planner-columns': String(this.columns().length),
      '--_planner-column-min': calendars ? 'var(--jig-planner-calendar-column-min)' : null,
      '--_planner-slot-minutes': String(this._slotMinutes()),
    };
  });

  private readonly _headSizes = elementsSizesSignal(this._timeHeads);
  private readonly _scrollerSize = elementSizeSignal(computed(() => this._timeScrollers()[0]));
  /** Whether the time grid is wider than the planner; otherwise it leaves sideways swipes alone. */
  protected readonly scrollsSideways = signal(false);

  protected headHeight(head: HTMLElement): number {
    const index = this._timeHeads().findIndex(({ nativeElement }) => nativeElement === head);
    return this._headSizes()[index]?.height ?? 0;
  }

  private dayHeadersOf(days: readonly Temporal.PlainDate[]): DayHeaderView[] {
    const locale = this.appliedLocale();
    const today = this.today();
    const calendars = this._columnCalendars();
    const span = Math.max(1, calendars.length);
    return days.map((date, index) => ({
      key: date.toString(),
      date,
      today: !!today && date.equals(today),
      weekday: formatDate(date, locale, { weekday: 'short' }),
      dayNumber: formatDate(date, locale, { day: 'numeric' }),
      label: formatDate(date, locale, { weekday: 'long', day: 'numeric', month: 'long' }),
      gridColumn: `${index * span + 2} / span ${span}`,
      calendars: calendars.map(calendar => ({ calendar, ...this.colorOf(calendar) })),
    }));
  }

  /** The accessible names of the columns: their day, and in the columns layout their calendar. */
  private columnLabelsOf(
    columns: readonly PlannerColumn[],
    headers: readonly DayHeaderView[]
  ): string[] {
    const calendars = this._calendarMap();
    const labels = new Map(headers.map(header => [header.key, header.label]));
    return columns.map(({ date, calendarId }) =>
      [labels.get(date.toString()), calendarId && calendars.get(calendarId)?.name]
        .filter(Boolean)
        .join(', ')
    );
  }

  protected readonly hourLabels = computed(() => {
    const locale = this.appliedLocale();
    const start = this.visibleStart();
    const range = this.visibleMinutes();
    const labels: { key: number; top: number; label: string }[] = [];
    for (let hour = Math.ceil(start / 60); hour * 60 < this.visibleEnd(); hour++) {
      if (hour * 60 === start) continue;
      labels.push({
        key: hour,
        top: ((hour * 60 - start) / range) * 100,
        label: formatHour(hour, locale, this.timeFormat()),
      });
    }
    return labels;
  });

  protected readonly slots = computed(() => {
    const step = this._slotMinutes();
    const slots: { minute: number; hourStart: boolean }[] = [];
    for (let minute = this.visibleStart(); minute < this.visibleEnd(); minute += step) {
      slots.push({ minute, hourStart: minute % 60 === 0 });
    }
    return slots;
  });

  private timeColumnsOf(
    columns: PlannerColumn[],
    entries: PlannerEntry<T>[],
    decorations: readonly PlannerDecoration[]
  ): TimeColumnView<T>[] {
    const tz = this.appliedTimeZone();
    const start = this.visibleStart();
    const end = this.visibleEnd();
    const range = this.visibleMinutes();
    const boxes = layoutTimeGrid(entries, columns, tz, start, end, this._slotMinutes());
    const today = this.today();
    const calendars = this._calendarMap();
    const source = this.sourceId();
    return columns.map((column, index) => ({
      key: `${column.date}|${column.calendarId ?? ''}`,
      index,
      column,
      calendar: column.calendarId ? calendars.get(column.calendarId) : undefined,
      today: !!today && column.date.equals(today),
      dayStart: index === 0 || !columns[index - 1]?.date.equals(column.date),
      items: boxes
        .filter(box => box.column === index)
        .map(box => this.timedView(box, source, `${box.entry.item.id}|${index}`)),
      decorations: decorations
        .filter(
          d =>
            !d.span.allDay &&
            (d.calendarId === undefined ||
              column.calendarId === undefined ||
              d.calendarId === column.calendarId)
        )
        .flatMap((decoration, i) => {
          const span = decoration.span;
          if (span.allDay) return [];
          const from = Math.max(minuteOfDay(span.start, column.date, tz), start);
          const to = Math.min(minuteOfDay(span.end, column.date, tz), end);
          if (to <= from) return [];
          return [
            {
              key: `${i}`,
              decoration,
              top: ((from - start) / range) * 100,
              height: ((to - from) / range) * 100,
            },
          ];
        }),
    }));
  }

  private allDayOf(columns: PlannerColumn[], entries: PlannerEntry<T>[]) {
    const layout = limitLanes(
      layoutLanes(entries.filter(isAllDayEntry), columns, this.appliedTimeZone()),
      columns.length,
      Math.max(1, this.maxAllDayItems()),
      this._editedId()
    );
    const source = this.sourceId();
    return {
      ...layout,
      bars: layout.bars.map(bar => ({
        ...this.itemView(bar.entry, 'all-day', bar.continuesBefore, bar.continuesAfter, source),
        key: `${bar.entry.item.id}|${bar.start}`,
        bar,
      })),
    };
  }

  /** The position of the now line, as a percentage of the visible hours, or `null` when out of view. */
  protected readonly nowTop = computed(() => {
    const now = this._now();
    if (!now || !this.nowIndicator()) return null;
    const local = now.withTimeZone(this.appliedTimeZone());
    const minute = local.hour * 60 + local.minute;
    if (minute < this.visibleStart() || minute > this.visibleEnd()) return null;
    return ((minute - this.visibleStart()) / this.visibleMinutes()) * 100;
  });

  // ---- Month view -----------------------------------------------------------------------------

  protected readonly monthWeekdays = computed(() => {
    const locale = this.appliedLocale();
    const first = startOfWeek(this.range().start, this._firstDay());
    const hidden = this._hidden();
    return Array.from({ length: 7 }, (_, i) => first.add({ days: i }))
      .filter(day => !hidden.has(day.dayOfWeek))
      .map(day => ({
        key: day.dayOfWeek,
        short: formatDate(day, locale, { weekday: 'short' }),
        long: formatDate(day, locale, { weekday: 'long' }),
      }));
  });

  /** The weeks of the month `date` is in. */
  protected readonly monthWeeks = computed(() =>
    this.view() === 'month' ? this.pane().items.weeks() : []
  );

  private weeksOf(
    month: Temporal.PlainDate,
    { start, end }: DayRange,
    entries: readonly PlannerEntry<T>[],
    limit: number
  ): MonthWeekView<T>[] {
    const hidden = this._hidden();
    const locale = this.appliedLocale();
    const tz = this.appliedTimeZone();
    const today = this.today();
    const source = this.sourceId();
    const weeks: MonthWeekView<T>[] = [];
    for (
      let weekStart = start, index = 0;
      Temporal.PlainDate.compare(weekStart, end) < 0;
      weekStart = weekStart.add({ days: 7 }), index++
    ) {
      const dates = daysBetween(weekStart, weekStart.add({ days: 7 })).filter(
        d => !hidden.has(d.dayOfWeek)
      );
      const columns = dates.map(date => ({ date }));
      const layout = limitLanes(
        layoutLanes(entries, columns, tz, this.doneLast()),
        columns.length,
        limit,
        this._editedId()
      );
      const weekNumber = weekStart.add({ days: (8 - weekStart.dayOfWeek) % 7 }).weekOfYear ?? 0;
      weeks.push({
        key: weekStart.toString(),
        index,
        weekNumber,
        weekNumberLabel: this.i18n['planner_weekNumber']({ week: weekNumber }),
        days: dates.map((date, column) => ({
          key: date.toString(),
          date,
          column,
          today: !!today && date.equals(today),
          otherMonth: date.month !== month.month,
          dayNumber: formatDate(
            date,
            locale,
            date.day === 1 ? { day: 'numeric', month: 'short' } : { day: 'numeric' }
          ),
          label: formatDate(date, locale, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          hidden: layout.hidden[column] ?? 0,
        })),
        bars: layout.bars.map(bar => ({
          ...this.itemView(
            bar.entry,
            this.monthPlacement(bar.entry),
            bar.continuesBefore,
            bar.continuesAfter,
            source
          ),
          key: `${bar.entry.item.id}|${bar.start}`,
          bar,
        })),
        lanes: layout.lanes,
      });
    }
    return weeks;
  }

  /** Timed items of one day are chips in the month; everything else is a bar. */
  private monthPlacement(entry: PlannerEntry<T>): PlannerPlacement {
    const { start, end } = laneDays(entry.span, this.appliedTimeZone());
    return isAllDayEntry(entry) || dayDiff(start, end) > 1 ? 'all-day' : 'chip';
  }

  /** The day whose hidden items the "+N more" popover lists. */
  protected readonly moreDate = signal<Temporal.PlainDate | null>(null);
  /** The calendar column of the all-day row the popover belongs to, in the `columns` layout. */
  protected readonly moreCalendar = signal<string | undefined>(undefined);
  protected readonly moreAnchor = signal<HTMLElement | null>(null);
  protected readonly moreItems = computed(() => {
    const date = this.moreDate();
    if (!date) return [];
    const tz = this.appliedTimeZone();
    const day = { start: date, end: date.add({ days: 1 }) };
    const calendar = this.moreCalendar();
    return this.entries()
      .filter(
        entry =>
          daysOverlap(laneDays(entry.span, tz), day) &&
          (!this.isTimeView() || isAllDayEntry(entry)) &&
          (calendar === undefined || entry.item.calendarId === calendar)
      )
      .sort(
        (a, b) =>
          this.doneRank(a) - this.doneRank(b) ||
          Number(isAllDayEntry(b)) - Number(isAllDayEntry(a)) ||
          spanStart(a.span) - spanStart(b.span)
      )
      .map(entry => ({
        ...this.itemView(entry, isAllDayEntry(entry) ? 'all-day' : 'chip', false, false, null),
        key: entry.item.id,
      }));
  });
  private doneRank(entry: PlannerEntry<T>): number {
    return Number(this.doneLast() && isDoneEntry(entry));
  }

  protected readonly moreTitle = computed(() => {
    const date = this.moreDate();
    return date
      ? formatDate(date, this.appliedLocale(), { weekday: 'long', day: 'numeric', month: 'long' })
      : '';
  });

  // ---- Year view ------------------------------------------------------------------------------

  private yearMonthsOf({ start, end }: DayRange, entries: PlannerEntry<T>[]): YearMonthView[] {
    const locale = this.appliedLocale();
    const tz = this.appliedTimeZone();
    const today = this.today();
    const markers = dayMarkers(entries, start, end, tz);
    const firstDay = this._firstDay();
    const plural = new Intl.PluralRules(locale);
    return Array.from({ length: 12 }, (_, i) => {
      const first = start.add({ months: i });
      const gridStart = startOfWeek(first, firstDay);
      const next = first.add({ months: 1 });
      const days: YearDayView[] = [];
      for (
        let day = gridStart;
        Temporal.PlainDate.compare(day, next) < 0 || days.length % 7 !== 0;
        day = day.add({ days: 1 })
      ) {
        if (day.month !== first.month || day.year !== first.year) {
          days.push({
            key: `x${days.length}`,
            date: null,
            dayNumber: '',
            today: false,
            label: '',
            count: 0,
            dots: [],
            overflow: false,
          });
          continue;
        }
        const marker = markers.get(day.toString());
        const label = formatDate(day, locale, { weekday: 'long', day: 'numeric', month: 'long' });
        days.push({
          key: day.toString(),
          date: day,
          dayNumber: String(day.day),
          today: !!today && day.equals(today),
          label: marker ? `${label}, ${this.itemCountLabel(marker.count, plural)}` : label,
          count: marker?.count ?? 0,
          dots: (marker?.calendars ?? [])
            .slice(0, 3)
            .map((calendar, k) => ({ key: `${k}`, ...this.colorOf(calendar) })),
          overflow: (marker?.calendars.length ?? 0) > 3,
        });
      }
      return {
        key: first.toString(),
        date: first,
        title: formatDate(first, locale, { month: 'long' }),
        weeks: Array.from({ length: days.length / 7 }, (_, week) => ({
          key: week,
          days: days.slice(week * 7, week * 7 + 7),
        })),
      };
    });
  }

  protected moreLabel(count: number): string {
    return this.i18n['planner_more']({ count });
  }

  private itemCountLabel(count: number, plural: Intl.PluralRules): string {
    return plural.select(count) === 'one'
      ? this.i18n['planner_itemCount_one']({ count })
      : this.i18n['planner_itemCount_other']({ count });
  }

  protected readonly yearWeekdays = computed(() => {
    const locale = this.appliedLocale();
    const first = startOfWeek(this.range().start, this._firstDay());
    return Array.from({ length: 7 }, (_, i) => {
      const day = first.add({ days: i });
      return {
        key: i,
        short: formatDate(day, locale, { weekday: 'narrow' }),
        long: formatDate(day, locale, { weekday: 'long' }),
      };
    });
  });

  // ---- Keyboard focus -------------------------------------------------------------------------

  /** The focused slot of the time grid, as a column index and minute. */
  protected readonly focusedSlot = signal<{ column: number; minute: number } | null>(null);
  /** The focused day of the all-day row, month or year view. */
  protected readonly focusedDate = signal<Temporal.PlainDate | null>(null, {
    equal: temporalEquals,
  });
  /** A keyboard range selection in the time grid: the anchor slot while Shift is held. */
  private readonly _keyboardSelection = signal<{ column: number; from: number; to: number } | null>(
    null
  );

  protected readonly activeSlot = computed(() => {
    const { column, minute } = this._activeSlotCandidate();
    return { column, minute: this.existingSlot(column, minute, 1) ?? minute };
  });

  private readonly _activeSlotCandidate = computed(() => {
    const slot = this.focusedSlot();
    const columns = this.columns();
    if (slot && slot.column < columns.length) return slot;
    const today = this.today();
    const index = today ? columns.findIndex(c => c.date.equals(today)) : -1;
    const scroll = Math.min(
      Math.max(timeMinutes(this.scrollTime()), this.visibleStart()),
      this.visibleEnd() - this._slotMinutes()
    );
    const minute =
      this.visibleStart() +
      Math.floor((scroll - this.visibleStart()) / this._slotMinutes()) * this._slotMinutes();
    return { column: Math.max(0, index), minute };
  });

  private readonly _activeCandidate = computed(
    () => {
      const focused = this.focusedDate();
      const { start, end } = this.range();
      if (
        focused &&
        Temporal.PlainDate.compare(focused, start) >= 0 &&
        Temporal.PlainDate.compare(focused, end) < 0
      ) {
        return focused;
      }
      const today = this.today();
      if (
        today &&
        Temporal.PlainDate.compare(today, start) >= 0 &&
        Temporal.PlainDate.compare(today, end) < 0
      ) {
        return today;
      }
      const anchor = this.anchor();
      return Temporal.PlainDate.compare(anchor, start) >= 0 &&
        Temporal.PlainDate.compare(anchor, end) < 0
        ? anchor
        : start;
    },
    { equal: temporalEquals }
  );

  /** The day that holds the tab stop of the day cells: the candidate, or the nearest visible day. */
  protected readonly activeDate = computed(
    () => {
      const candidate = this._activeCandidate();
      const hidden = this._hidden();
      if (this.view() === 'year' || !hidden.has(candidate.dayOfWeek)) return candidate;
      const { start, end } = this.range();
      for (let offset = 1; offset < 7; offset++) {
        for (const day of [candidate.add({ days: offset }), candidate.subtract({ days: offset })]) {
          const inRange =
            Temporal.PlainDate.compare(day, start) >= 0 && Temporal.PlainDate.compare(day, end) < 0;
          if (inRange && !hidden.has(day.dayOfWeek)) return day;
        }
      }
      return candidate;
    },
    { equal: temporalEquals }
  );

  /** The polite live region text. */
  protected readonly announcement = signal('');

  // ---- Dragging -------------------------------------------------------------------------------

  private readonly _drag = signal<DragState<T> | null>(null);
  /** An emitted edit shown until `items` changes or the linger time passes. */
  private readonly _pending = signal<{
    edit: PlannerEdit<T>;
    entry: PlannerEntry<T> | null;
  } | null>(null);
  /** The confirmed keyboard edit the app has not applied yet; it is announced once it does. */
  private _unanswered: {
    edit: PlannerEdit<T>;
    entry: PlannerEntry<T>;
    cancelled: boolean;
  } | null = null;
  private _pendingTimer: ReturnType<typeof setTimeout> | undefined;
  private _suppressClick = false;
  private _longPressTimer: ReturnType<typeof setTimeout> | undefined;
  private _scrollFrame: number | undefined;

  protected readonly draggingMode = computed(() => {
    const drag = this._drag();
    if (!drag?.started) return null;
    return drag.mode === 'move' ? 'move' : drag.mode === 'create' ? 'create' : 'resize';
  });

  /** The live edit of the running drag, after the guards; `null` when the drop would be rejected. */
  private readonly _dragEdit = computed(() => {
    const drag = this._drag();
    if (!drag?.started) return undefined;
    return this.guard(this.computeEdit(drag, drag.current));
  });

  /** A keyboard edit being previewed: Enter emits it, Escape drops it. */
  private readonly _keyboardEdit = signal<{
    entry: PlannerEntry<T>;
    span: PlannerSpan;
    calendarId: string;
    moved: boolean;
    edit: PlannerEdit<T> | null;
  } | null>(null);

  /** The id of the item whose keyboard edit is being previewed. */
  protected readonly keyboardEditId = computed(() => this._keyboardEdit()?.entry.item.id ?? null);

  /** The id of the item being dragged or awaiting its update, faded in place. */
  protected readonly sourceId = computed(() => {
    const drag = this._drag();
    if (drag?.started && drag.entry) return drag.entry.item.id;
    const keyboard = this._keyboardEdit();
    if (keyboard) return keyboard.entry.item.id;
    return this._pending()?.entry?.item.id ?? null;
  });

  /** The item edited last, which stays out of "+N more" so that it and its focus don't disappear. */
  private readonly _editedId = linkedSignal<string | null, string | null>({
    source: this.sourceId,
    computation: (id, previous) => id ?? previous?.value ?? null,
  });

  /** The preview item (the dragged item at its new place) or the pending edit. */
  private readonly _ghost = computed(() => {
    const drag = this._drag();
    const edit = this._dragEdit();
    if (drag?.started) {
      if (drag.mode === 'create') return null;
      const span = edit?.span ?? drag.entry?.span;
      if (!drag.entry || !span) return null;
      return {
        entry: {
          ...drag.entry,
          span,
          calendar: this.calendarFor(edit?.calendarId ?? drag.entry.item.calendarId),
        },
        invalid: edit === null,
      };
    }
    const keyboard = this._keyboardEdit();
    if (keyboard) {
      return {
        entry: {
          ...keyboard.entry,
          span: keyboard.edit?.span ?? keyboard.span,
          calendar: this.calendarFor(keyboard.calendarId),
        },
        invalid: keyboard.edit === null,
      };
    }
    const pending = this._pending();
    if (pending?.entry) {
      return {
        entry: {
          ...pending.entry,
          span: pending.edit.span,
          calendar: this.calendarFor(pending.edit.calendarId ?? pending.entry.item.calendarId),
        },
        invalid: false,
      };
    }
    return null;
  });

  protected readonly ghostTimed = computed(() => {
    const ghost = this._ghost();
    if (!ghost || !this.isTimeView() || isAllDayEntry(ghost.entry)) return [];
    const columns = this.columns();
    return layoutTimeGrid(
      [ghost.entry],
      columns,
      this.appliedTimeZone(),
      this.visibleStart(),
      this.visibleEnd(),
      0
    ).map(box => ({
      ...this.timedView(box, null, `ghost|${box.column}`),
      invalid: ghost.invalid,
    }));
  });

  protected readonly ghostBars = computed(() => {
    const ghost = this._ghost();
    if (!ghost) return [];
    const tz = this.appliedTimeZone();
    if (this.isTimeView()) {
      if (!isAllDayEntry(ghost.entry)) return [];
      return layoutLanes([ghost.entry], this.columns(), tz).map(bar => ({
        ...this.itemView(bar.entry, 'all-day', bar.continuesBefore, bar.continuesAfter, null),
        key: `ghost|${bar.start}`,
        week: -1,
        bar,
        invalid: ghost.invalid,
      }));
    }
    if (this.view() !== 'month') return [];
    return this.monthWeeks().flatMap(week => {
      const columns = week.days.map(d => ({ date: d.date }));
      return layoutLanes([ghost.entry], columns, tz).map(bar => ({
        ...this.itemView(
          bar.entry,
          this.monthPlacement(bar.entry),
          bar.continuesBefore,
          bar.continuesAfter,
          null
        ),
        key: `ghost|${week.index}|${bar.start}`,
        week: week.index,
        bar,
        invalid: ghost.invalid,
      }));
    });
  });

  /** The drag-to-create selection, in grid terms. */
  protected readonly selection = computed(() => {
    const drag = this._drag();
    const keyboard = this._keyboardSelection();
    const tz = this.appliedTimeZone();
    let edit: PlannerEdit<T> | null | undefined;
    if (drag?.started && drag.mode === 'create') {
      edit = this._dragEdit() ?? this.computeEdit(drag, drag.current);
    } else if (keyboard) {
      edit = this.keyboardSelectionEdit(keyboard);
    }
    if (!edit) return null;
    const span = edit.span;
    const invalid = this._drag()?.started ? this._dragEdit() === null : false;
    const label = formatSpanTime(span, this.appliedLocale(), tz, this.timeFormat());
    if ('point' in span) return null;
    if (!span.allDay) {
      const segments = this.columns().flatMap((column, index) => {
        if (column.calendarId !== undefined && column.calendarId !== edit.calendarId) return [];
        const from = Math.max(this.visibleStart(), minuteOfDay(span.start, column.date, tz));
        const to = Math.min(this.visibleEnd(), minuteOfDay(span.end, column.date, tz));
        if (to <= from) return [];
        return {
          column: index,
          top: ((from - this.visibleStart()) / this.visibleMinutes()) * 100,
          height: ((to - from) / this.visibleMinutes()) * 100,
        };
      });
      return { area: 'time' as const, segments, label, invalid };
    }
    return {
      area: 'days' as const,
      start: span.start,
      end: span.end,
      calendarId: edit.calendarId,
      label,
      invalid,
    };
  });

  /** All-day or month selection bars, per week for the month view. */
  protected readonly daySelectionBars = computed(() => {
    const selection = this.selection();
    if (!selection || selection.area !== 'days') return [];
    const entrySpan = { allDay: true as const, start: selection.start, end: selection.end };
    const fake = {
      item: { id: 'selection', type: 'event', calendarId: selection.calendarId ?? '' },
      span: entrySpan,
    } as unknown as PlannerEntry;
    const tz = this.appliedTimeZone();
    if (this.isTimeView()) {
      const columns = this.columns().filter(
        c => !selection.calendarId || !c.calendarId || c.calendarId === selection.calendarId
      );
      const all = this.columns();
      return layoutLanes([fake], columns, tz).map(bar => {
        const first = all.indexOf(columns[bar.start] as PlannerColumn);
        const last = all.indexOf(columns[bar.end - 1] as PlannerColumn);
        return {
          key: `s${bar.start}`,
          week: -1,
          start: first,
          end: last + 1,
          invalid: selection.invalid,
        };
      });
    }
    return this.monthWeeks().flatMap(week =>
      layoutLanes(
        [fake],
        week.days.map(d => ({ date: d.date })),
        tz
      ).map(bar => ({
        key: `s${week.index}|${bar.start}`,
        week: week.index,
        start: bar.start,
        end: bar.end,
        invalid: selection.invalid,
      }))
    );
  });

  constructor() {
    super();
    effect(() => {
      const range = this.range();
      untracked(() => this.visibleRangeChange.emit({ start: range.start, end: range.end }));
    });
    // A new items list means the app has answered the pending edit, whether it applied it or not.
    effect(() => {
      this.items();
      untracked(() => {
        this.clearPending();
        this.announceAnswer();
        this.keepItemFocus();
        const editing = this._keyboardEdit();
        if (editing && !this.entries().some(entry => entry.item.id === editing.entry.item.id)) {
          this._keyboardEdit.set(null);
        }
      });
    });
    if (this._platform.isBrowser) {
      afterNextRender(() => {
        this._now.set(Temporal.Now.zonedDateTimeISO(this.appliedTimeZone()));
        const timer = setInterval(
          () => this._now.set(Temporal.Now.zonedDateTimeISO(this.appliedTimeZone())),
          30_000
        );
        this._destroyRef.onDestroy(() => clearInterval(timer));
      });
      this.scrollToTimeOnOpen();
      this.measureMonthLanes();
      this.measureSidewaysScroll();
      effect(() => {
        if (!this.swiping()) return;
        untracked(() => {
          if (!this._drag()?.started) this.endDrag();
          this._morePopover()?.hide();
        });
      });
    }
    this._destroyRef.onDestroy(() => {
      this.endDrag();
      clearTimeout(this._pendingTimer);
    });
  }

  // ---- Public API -----------------------------------------------------------------------------

  /** Moves the view one step back or forward: a day, week, month, year or the agenda length. With `swipe` on, the view slides. */
  public step(direction: 1 | -1): void {
    const swipeView = this._swipeView();
    if (swipeView) swipeView.step(direction);
    else this.date.set(stepAnchor(this.view(), this.anchor(), direction, this.agendaDays()));
  }

  /** Shows today in the current view. */
  public goToToday(): void {
    this.date.set(Temporal.Now.plainDateISO(this.appliedTimeZone()));
  }

  /** Switches the view, optionally to a new date. */
  public showView(view: PlannerView, date?: Temporal.PlainDate): void {
    if (date) this.date.set(date);
    this.view.set(view);
  }

  /** The localized title of the visible range, e.g. for a custom toolbar. */
  public readonly title = this.rangeTitle;

  // ---- Rendering helpers ----------------------------------------------------------------------

  protected colorOf(calendar: PlannerCalendar | undefined): {
    classes: string;
    color: string | null;
  } {
    const color = calendar?.color;
    if (!color) return { classes: '', color: null };
    if (PALETTE.has(color)) {
      return { classes: this.theme.class(`color-${color}` as 'color-primary'), color: null };
    }
    return { classes: '', color };
  }

  private calendarFor(id: string): PlannerCalendar | undefined {
    return this._calendarMap().get(id);
  }

  // ---- Agenda view ----------------------------------------------------------------------------

  /** The days of the agenda that have items, each with its items in time order. */
  private agendaOf({ start, end }: DayRange, items: PlannerEntry<T>[]): AgendaDayView<T>[] {
    const tz = this.appliedTimeZone();
    const locale = this.appliedLocale();
    const today = this.today();
    const entries = [...items].sort(
      (a, b) =>
        this.doneRank(a) - this.doneRank(b) ||
        Number(isAllDayEntry(b)) - Number(isAllDayEntry(a)) ||
        spanStart(a.span) - spanStart(b.span) ||
        a.item.id.localeCompare(b.item.id)
    );
    const days: AgendaDayView<T>[] = [];
    for (const date of daysBetween(start, end)) {
      const day = { start: date, end: date.add({ days: 1 }) };
      const rows = entries
        .filter(entry => daysOverlap(spanDays(entry.span, tz), day))
        .map(entry => ({
          key: entry.item.id,
          time: this.agendaTime(entry.span, date),
          view: this.itemView(entry, 'agenda', false, false, null),
        }));
      if (!rows.length) continue;
      days.push({
        key: date.toString(),
        date,
        parts: formatDayParts(date, locale),
        today: !!today && date.equals(today),
        rows,
      });
    }
    return days;
  }

  /** The time column of an agenda row: the item's times on that day, or "All day". */
  private agendaTime(span: PlannerSpan, date: Temporal.PlainDate): string {
    const tz = this.appliedTimeZone();
    const locale = this.appliedLocale();
    if ('point' in span) return formatTime(span.point, locale, tz, this.timeFormat());
    if (span.allDay) return this.i18n['planner_allDay']();
    const days = spanDays(span, tz);
    const first = days.start.equals(date);
    const last = days.end.subtract({ days: 1 }).equals(date);
    if (first && last) return formatSpanTime(span, locale, tz, this.timeFormat());
    if (first) return `${formatTime(span.start, locale, tz, this.timeFormat())} –`;
    if (last) return `– ${formatTime(span.end, locale, tz, this.timeFormat())}`;
    return this.i18n['planner_allDay']();
  }

  /** Up and Down move between agenda items. */
  private focusAgendaSibling(current: HTMLElement, direction: 1 | -1): void {
    const items = Array.from(
      this.element.nativeElement.querySelectorAll<HTMLElement>(
        '[data-agenda] [data-item-id]:not([data-ghost])'
      )
    );
    items[items.indexOf(current) + direction]?.focus();
  }

  protected itemView(
    entry: PlannerEntry<T>,
    placement: PlannerPlacement,
    continuesBefore: boolean,
    continuesAfter: boolean,
    source: string | null
  ): PlannerItemView<T> {
    const tz = this.appliedTimeZone();
    const locale = this.appliedLocale();
    const definition = entry.definition;
    const item = entry.item;
    const timeLabel = formatSpanTime(entry.span, locale, tz, this.timeFormat());
    const startLabel =
      'point' in entry.span
        ? timeLabel
        : entry.span.allDay
          ? ''
          : formatTime(entry.span.start, locale, tz, this.timeFormat());
    const color = this.colorOf(entry.calendar);
    const title = item.title || this.i18n['planner_untitled']();
    const labelContext = { calendar: entry.calendar, timeLabel, placement };
    const stateLabel = definition.stateLabel?.(item, { done: this.i18n['planner_done']() });
    // The default name starts with the text the built-in templates show, so it contains the visible label.
    const location = (item as Partial<PlannerEvent>).location;
    const shown =
      placement === 'timed'
        ? [title, timeLabel, location]
        : placement === 'all-day'
          ? [title]
          : placement === 'agenda'
            ? [title, location]
            : [startLabel, title];
    const label =
      definition.label?.(item, labelContext) ??
      [
        shown.filter(Boolean).join(' '),
        placement === 'agenda'
          ? timeLabel || this.i18n['planner_allDay']()
          : placement === 'all-day'
            ? timeLabel
            : '',
        formatSpanDays(entry.span, locale, tz),
        entry.calendar?.name,
        stateLabel,
      ]
        .filter(Boolean)
        .join(', ');
    const editable = !this.readonly();
    const state = { ...definition.state?.(item) };
    if (source === item.id) state['source'] = true;
    const movable = editable && placement !== 'agenda' && itemFlag(definition.movable, item);
    const resizable =
      editable &&
      !('point' in entry.span) &&
      placement !== 'chip' &&
      placement !== 'agenda' &&
      itemFlag(definition.resizable, item);
    const toggles = editable && definition.keyActions?.['Control+Enter'] === 'toggle';
    const instructions = [movable && 'move', resizable && 'resize', toggles && 'toggle'];
    return {
      key: item.id,
      entry,
      placement,
      label,
      classes: `${this.theme.class('item')} ${color.classes}`.trim(),
      color: color.color,
      state,
      describedBy:
        instructions
          .filter(Boolean)
          .map(name => `${this.baseId}-${name}`)
          .join(' ') || null,
      keyShortcuts: (editable && Object.keys(definition.keyActions ?? {}).join(' ')) || null,
      movable,
      resizable,
      continuesBefore,
      continuesAfter,
      context: {
        $implicit: item,
        span: entry.span,
        placement,
        calendar: entry.calendar,
        timeLabel,
        startLabel,
        action: (name: string) => this.itemActionTriggered.emit({ item, action: name }),
      },
    };
  }

  protected asEvent(item: PlannerItem): Partial<PlannerEvent> {
    return item as Partial<PlannerEvent>;
  }

  protected asTask(item: PlannerItem): Partial<PlannerTask> {
    return item as Partial<PlannerTask>;
  }

  /** A time-grid item; items of half an hour or less get a single-line `data-compact` layout. */
  private timedView(box: TimedBox<T>, source: string | null, key: string): TimedItemView<T> {
    const view = this.itemView(
      box.entry,
      box.point ? 'point' : 'timed',
      box.continuesBefore,
      box.continuesAfter,
      source
    );
    const compact =
      !box.point &&
      Math.min(box.endMinute, this.visibleEnd()) - Math.max(box.startMinute, this.visibleStart()) <=
        30;
    return { ...view, key, box, state: compact ? { ...view.state, compact: true } : view.state };
  }

  protected timedStyle(box: TimedBox<T>): Record<string, string | null> {
    return {
      top: `${box.top * 100}%`,
      height: box.point ? null : `${box.height * 100}%`,
      'inset-inline-start': `calc(${box.left * 100}% + 1px)`,
      width: `calc(${box.width * 100}% - 3px)`,
    };
  }

  /** Accessible slot names, cached per column and minute; empty for a slot the clocks skip. */
  private slotLabelsOf(columns: readonly PlannerColumn[]) {
    const locale = this.appliedLocale();
    const tz = this.appliedTimeZone();
    const slot = this._slotMinutes();
    const newItem = this.i18n['planner_newItem'];
    newItem(); // read here, so a language switch renews the cache
    const calendars = this._calendarMap();
    const time = this.timeFormat(); // read here, so a new format renews the cache
    const cache = new Map<string, string>();
    return (column: number, minute: number): string => {
      const key = `${column}|${minute}`;
      let label = cache.get(key);
      if (label === undefined) {
        const target = columns[column];
        if (!target) return '';
        const span = wallClockSpan(target.date, minute, minute + slot, tz);
        const calendar = target.calendarId ? calendars.get(target.calendarId)?.name : undefined;
        label = span
          ? newItem({
              range: [formatSpan(span, locale, tz, time), calendar].filter(Boolean).join(', '),
            })
          : '';
        cache.set(key, label);
      }
      return label;
    };
  }

  /** The nearest slot of a column from `minute` on in `direction` that the clocks don't skip. */
  private existingSlot(column: number, minute: number, direction: 1 | -1): number | undefined {
    const minutes = this.slots().map(slot => slot.minute);
    const label = this.pane().slotLabels();
    if (direction < 0) minutes.reverse();
    return minutes.find(m => (m - minute) * direction >= 0 && label(column, m));
  }

  // ---- Clicks ---------------------------------------------------------------------------------

  protected onItemClick(view: PlannerItemView<T>, event: MouseEvent): void {
    if (this._suppressClick) {
      this._suppressClick = false;
      return;
    }
    event.stopPropagation();
    this.itemClicked.emit({ item: view.entry.item, event });
  }

  protected onDayClick(date: Temporal.PlainDate, event?: Event): void {
    event?.stopPropagation();
    this.dayClicked.emit({ date });
    if (this.drillDown()) {
      this.showView('day', date);
    }
  }

  protected onMonthTitleClick(date: Temporal.PlainDate): void {
    this.dayClicked.emit({ date });
    if (this.drillDown()) {
      this.showView('month', date);
    }
  }

  protected openMore(date: Temporal.PlainDate, event: Event, calendarId?: string): void {
    event.stopPropagation();
    const button = event.currentTarget as HTMLElement;
    // Safari does not focus a clicked button, and the popover returns the focus to where it was.
    button.focus();
    this.moreCalendar.set(calendarId);
    this.moreAnchor.set(button);
    this.moreDate.set(date);
    this._morePopover()?.show();
  }

  /** Follows a swipe or step to the next or previous page, and moves focus to the same place there. */
  protected pageTo(index: number): void {
    const active = this._document.activeElement;
    const focused = !!this._swipeView()?.element.nativeElement.contains(active);
    const direction = index > this.pageIndex() ? 1 : -1;
    this.date.set(stepAnchor(this.view(), this.anchor(), direction, this.agendaDays()));
    if (!focused) return;
    const inSlot = !!active?.closest('[data-slot]');
    afterNextRender(
      () => {
        const { column, minute } = this.activeSlot();
        const target = inSlot
          ? `[data-time-col="${column}"] [data-slot="${minute}"]`
          : `[data-day="${this.activeDate()}"]`;
        this.findShown(target)?.focus({ preventScroll: true });
      },
      { injector: this.injector }
    );
  }

  // ---- Pointer interaction --------------------------------------------------------------------

  protected onPointerDown(event: PointerEvent): void {
    this.cancelKeyboardEdit(false);
    if (event.button !== 0 || this._drag()) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const itemElement = target.closest<HTMLElement>('[data-item-id]');
    const inPopover = !!target.closest('jig-popover');
    // A touch that caught the moving pages, or a second finger, belongs to the swipe.
    const swipes = this.canSwipe() && !inPopover && event.pointerType === 'touch';
    if (swipes && (this.swiping() || !event.isPrimary)) return;
    if (inPopover || (!itemElement && target.closest('button'))) return;
    const hit = this.hitAt(event.clientX, event.clientY);
    if (!hit) return;

    let mode: DragMode;
    let entry: PlannerEntry<T> | null = null;
    if (itemElement) {
      entry = this.entries().find(e => e.item.id === itemElement.dataset['itemId']) ?? null;
      if (!entry || this.readonly()) return;
      const edge = target.closest<HTMLElement>('[data-edge]')?.dataset['edge'];
      if (edge && itemFlag(entry.definition.resizable, entry.item) && !('point' in entry.span)) {
        mode = edge === 'start' ? 'resize-start' : 'resize-end';
      } else if (itemFlag(entry.definition.movable, entry.item)) {
        mode = 'move';
      } else {
        return;
      }
    } else {
      mode = 'create';
    }

    let grabMinutes = 0;
    if (entry && hit.area === 'time') {
      const span = entry.span;
      const date = this.columns()[hit.column]?.date;
      if (date && !('point' in span) && !span.allDay) {
        grabMinutes = hit.minute - minuteOfDayUnclamped(span.start, date, this.appliedTimeZone());
      }
    }

    const state: DragState<T> = {
      mode,
      entry,
      origin: hit,
      current: hit,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      started: false,
      grabMinutes,
    };
    this._drag.set(state);
    this.listen();
    if (event.pointerType === 'touch') {
      this._longPressTimer = setTimeout(() => this.startDrag(), LONG_PRESS_MS);
    } else if (mode === 'create') {
      event.preventDefault();
    }
  }

  private _unlisten: (() => void)[] = [];

  private listen(): void {
    const win = this._document.defaultView;
    if (!win) return;
    const move = (e: PointerEvent) => this.onPointerMove(e);
    const up = (e: PointerEvent) => this.onPointerUp(e);
    const cancel = () => this.cancelDrag();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this._drag()) {
        e.preventDefault();
        this.cancelDrag();
      }
    };
    const touchMove = (e: TouchEvent) => {
      if (this._drag()?.started) e.preventDefault();
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', cancel);
    win.addEventListener('keydown', key, true);
    win.addEventListener('touchmove', touchMove, { passive: false });
    this._unlisten = [
      () => win.removeEventListener('pointermove', move),
      () => win.removeEventListener('pointerup', up),
      () => win.removeEventListener('pointercancel', cancel),
      () => win.removeEventListener('keydown', key, true),
      () => win.removeEventListener('touchmove', touchMove),
    ];
  }

  private startDrag(): void {
    const drag = this._drag();
    if (!drag || drag.started || (drag.mode === 'create' && this.readonly())) return;
    this._drag.set({ ...drag, started: true });
    this._morePopover()?.hide();
  }

  private onPointerMove(event: PointerEvent): void {
    const drag = this._drag();
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (!drag.started) {
      if (event.pointerType === 'touch') {
        if (distance > TOUCH_SLOP) this.endDrag();
        return;
      }
      if (distance < DRAG_THRESHOLD) return;
      this.startDrag();
      if (!this._drag()?.started) return;
    }
    event.preventDefault();
    this.updateDrag(event.clientX, event.clientY);
    this.autoScroll();
  }

  private updateDrag(x: number, y: number): void {
    const drag = this._drag();
    if (!drag) return;
    const hit = this.hitAt(x, y) ?? drag.current;
    this._drag.set({ ...drag, current: hit, lastX: x, lastY: y });
  }

  private onPointerUp(event: PointerEvent): void {
    const drag = this._drag();
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.started) {
      this.endDrag();
      if (drag.mode === 'create') this.emitSlotClick(drag.origin);
      return;
    }
    const edit = this._dragEdit();
    this.endDrag();
    this._suppressClick = drag.entry !== null;
    setTimeout(() => (this._suppressClick = false));
    if (edit) this.commit(edit, drag.entry);
  }

  private cancelDrag(): void {
    if (this._drag()?.started) {
      this._suppressClick = true;
      setTimeout(() => (this._suppressClick = false));
    }
    this.endDrag();
  }

  private endDrag(): void {
    clearTimeout(this._longPressTimer);
    if (this._scrollFrame !== undefined) cancelAnimationFrame(this._scrollFrame);
    this._scrollFrame = undefined;
    this._unlisten.forEach(fn => fn());
    this._unlisten = [];
    this._drag.set(null);
  }

  /** Scrolls the time grid while the pointer is near its top or bottom edge. */
  private autoScroll(): void {
    const scroller = this.shownScroller();
    const drag = this._drag();
    if (!scroller || !drag?.started || this._scrollFrame !== undefined) return;
    const step = () => {
      this._scrollFrame = undefined;
      const current = this._drag();
      if (!current?.started) return;
      const rect = scroller.getBoundingClientRect();
      let delta = 0;
      if (current.lastY < rect.top + EDGE_SCROLL_ZONE) delta = -EDGE_SCROLL_SPEED;
      else if (current.lastY > rect.bottom - EDGE_SCROLL_ZONE) delta = EDGE_SCROLL_SPEED;
      if (!delta) return;
      const before = scroller.scrollTop;
      scroller.scrollTop += delta;
      if (scroller.scrollTop === before) return;
      this.updateDrag(current.lastX, current.lastY);
      this._scrollFrame = requestAnimationFrame(step);
    };
    this._scrollFrame = requestAnimationFrame(step);
  }

  // ---- Drops from outside (`externalDrop`) -------------------------------------------------------

  /** The slot a drag from outside is over: a timed slot of one slot's length, or a whole day. */
  private externalSlot(event: DragEvent): PlannerSlotEvent | null {
    if (!this.externalDrop() || this.readonly()) return null;
    const hit = this.hitAt(event.clientX, event.clientY);
    const date = hit && this.dateOf(hit);
    if (!hit || !date) return null;
    const calendarId = this.calendarOf(hit);
    if (hit.area === 'time') {
      const tz = this.appliedTimeZone();
      const minute = Math.min(
        Math.floor(hit.minute / this._snapMinutes()) * this._snapMinutes(),
        MINUTES_PER_DAY - this._snapMinutes()
      );
      const span = wallClockSpan(date, minute, minute + this._slotMinutes(), tz);
      return span ? { start: span.start, end: span.end, calendarId } : null;
    }
    return { start: date, end: date.add({ days: 1 }), calendarId };
  }

  /** Lets a drop happen over a slot or day (the browser refuses drops unless `dragover` is cancelled). */
  protected onExternalDragOver(event: DragEvent): void {
    if (this.externalSlot(event)) event.preventDefault();
  }

  protected onExternalDrop(event: DragEvent): void {
    const slot = this.externalSlot(event);
    if (!slot || !event.dataTransfer) return;
    event.preventDefault();
    this.externalDropped.emit({ ...slot, dataTransfer: event.dataTransfer, nativeEvent: event });
  }

  /** Finds the grid position under a viewport point. */
  private hitAt(x: number, y: number): Hit | null {
    const root = this.element.nativeElement;
    const element = this._document.elementFromPoint?.(x, y) as HTMLElement | null;
    if (!element || !root.contains(element)) return null;
    const timeColumn = element.closest<HTMLElement>('[data-time-col]');
    if (timeColumn) {
      const rect = timeColumn.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (y - rect.top) / Math.max(1, rect.height)));
      return {
        area: 'time',
        column: Number(timeColumn.dataset['timeCol']),
        minute: this.visibleStart() + ratio * this.visibleMinutes(),
      };
    }
    const allDay = element.closest<HTMLElement>('[data-all-day-body]');
    if (allDay) {
      return { area: 'all-day', column: columnAt(allDay, x, this.columns().length) };
    }
    const week = element.closest<HTMLElement>('[data-month-week]');
    if (week) {
      const index = Number(week.dataset['monthWeek']);
      const days = this.monthWeeks()[index]?.days.length ?? 7;
      return { area: 'month', week: index, column: columnAt(week, x, days) };
    }
    return null;
  }

  private dateOf(hit: Hit): Temporal.PlainDate | undefined {
    if (hit.area === 'month') return this.monthWeeks()[hit.week]?.days[hit.column]?.date;
    return this.columns()[hit.column]?.date;
  }

  private calendarOf(hit: Hit): string | undefined {
    return hit.area === 'month' ? undefined : this.columns()[hit.column]?.calendarId;
  }

  private snapMinute(minute: number): number {
    const snap = this._snapMinutes();
    return Math.round(minute / snap) * snap;
  }

  /** The edit a drag would make if dropped at `hit`, before guards. */
  private computeEdit(drag: DragState<T>, hit: Hit): PlannerEdit<T> | null {
    const tz = this.appliedTimeZone();
    const snap = this._snapMinutes();
    const origin = drag.origin;
    if (drag.mode === 'create') {
      if (origin.area === 'time') {
        const target = hit.area === 'time' ? hit : origin;
        const fromDate = this.dateOf(origin);
        const toDate = this.dateOf(target);
        if (!fromDate || !toDate) return null;
        const p = { date: fromDate, minute: origin.minute };
        const q = { date: toDate, minute: target.minute };
        const order = Temporal.PlainDate.compare(p.date, q.date) || Math.sign(p.minute - q.minute);
        const [a, b] = order <= 0 ? [p, q] : [q, p];
        const lo = Math.floor(a.minute / snap) * snap;
        const ceil = Math.ceil(b.minute / snap) * snap;
        const hi = a.date.equals(b.date) ? Math.max(lo + snap, ceil) : ceil;
        const span = wallClockSpan(a.date, lo, hi, tz, b.date);
        return span && { action: 'create', span, calendarId: this.calendarOf(origin) };
      }
      const from = this.dateOf(origin);
      const to = hit.area === origin.area ? this.dateOf(hit) : from;
      if (!from || !to) return null;
      const [start, last] = Temporal.PlainDate.compare(from, to) <= 0 ? [from, to] : [to, from];
      return {
        action: 'create',
        span: { allDay: true, start, end: last.add({ days: 1 }) },
        calendarId: this.calendarOf(origin),
      };
    }

    const entry = drag.entry;
    if (!entry) return null;
    const span = entry.span;
    const item = entry.item;
    const date = this.dateOf(hit);
    if (!date) return null;

    if (drag.mode === 'move') {
      const calendarId = this.calendarOf(hit) ?? item.calendarId;
      const convertible = itemFlag(entry.definition.convertible, item);
      if (hit.area === 'time') {
        const minute = this.snapMinute(hit.minute - drag.grabMinutes);
        if ('point' in span) {
          return {
            action: 'move',
            item,
            span: { point: wallClock(date, this.snapMinute(hit.minute), tz) },
            calendarId,
          };
        }
        if (span.allDay) {
          if (!convertible) return null;
          const start = wallClock(date, this.snapMinute(hit.minute), tz);
          return {
            action: 'move',
            item,
            span: { allDay: false, start, end: start.add({ hours: 1 }) },
            calendarId,
          };
        }
        const start = wallClock(
          date,
          origin.area === 'time' ? minute : this.snapMinute(hit.minute),
          tz
        );
        return {
          action: 'move',
          item,
          span: { allDay: false, start, end: start.add(span.start.until(span.end)) },
          calendarId,
        };
      }
      // All-day row or month: whole days.
      if (origin.area === 'time' && !isAllDayEntry(entry)) {
        if (!convertible || hit.area !== 'all-day') return null;
        return {
          action: 'move',
          item,
          span: { allDay: true, start: date, end: date.add({ days: 1 }) },
          calendarId,
        };
      }
      const originDate = this.dateOf(origin) ?? date;
      return {
        action: 'move',
        item,
        span: shiftSpanDays(span, dayDiff(originDate, date)),
        calendarId,
      };
    }

    // Resizing.
    if ('point' in span) return null;
    const fromStart = drag.mode === 'resize-start';
    if (span.allDay) {
      if (hit.area === 'time') return null;
      if (fromStart) {
        const start =
          Temporal.PlainDate.compare(date, span.end) < 0 ? date : span.end.subtract({ days: 1 });
        return { action: 'resize', item, span: { allDay: true, start, end: span.end } };
      }
      const end = date.add({ days: 1 });
      return {
        action: 'resize',
        item,
        span: {
          allDay: true,
          start: span.start,
          end: Temporal.PlainDate.compare(end, span.start) > 0 ? end : span.start.add({ days: 1 }),
        },
      };
    }
    if (hit.area !== 'time') {
      if (fromStart) return null;
      // A timed bar in the month or all-day row resizes by whole days, keeping its end time.
      const end = span.end.withTimeZone(tz);
      const days = dayDiff(end.toPlainDate(), date);
      const moved = end.add({ days: days + (end.hour === 0 && end.minute === 0 ? 1 : 0) });
      return Temporal.ZonedDateTime.compare(moved, span.start) > 0
        ? { action: 'resize', item, span: { allDay: false, start: span.start, end: moved } }
        : null;
    }
    const at = wallClock(date, this.snapMinute(hit.minute), tz);
    if (fromStart) {
      const latest = span.end.subtract({ minutes: snap });
      return {
        action: 'resize',
        item,
        span: {
          allDay: false,
          start: Temporal.ZonedDateTime.compare(at, latest) < 0 ? at : latest,
          end: span.end,
        },
      };
    }
    const earliest = span.start.add({ minutes: snap });
    return {
      action: 'resize',
      item,
      span: {
        allDay: false,
        start: span.start,
        end: Temporal.ZonedDateTime.compare(at, earliest) > 0 ? at : earliest,
      },
    };
  }

  /** Runs the feature guards over an edit; `null` means rejected. */
  private guard(edit: PlannerEdit<T> | null): PlannerEdit<T> | null {
    let current: PlannerEdit<T> | null = edit;
    const context = this.rangeContext();
    for (const feature of this._features()) {
      if (!current) return null;
      if (!feature.guardEdit) continue;
      const result = feature.guardEdit(current as PlannerEdit, context) as PlannerEdit<T> | null;
      current = result ? { ...result, action: current.action, item: current.item } : null;
    }
    return current;
  }

  /** Emits an accepted edit and keeps showing it until the app answers; `false` when it changes nothing. */
  private commit(accepted: PlannerEdit<T>, entry: PlannerEntry<T> | null): boolean {
    this._unanswered = null;
    if (accepted.action === 'create') {
      this.rangeSelected.emit(slotEvent(accepted));
      return true;
    }
    const item = accepted.item;
    if (!entry || !item) return false;
    const edit = { ...accepted, span: inZoneOf(accepted.span, entry.span) };
    const calendarId = edit.calendarId ?? item.calendarId;
    if (spansEqual(entry.span, edit.span) && calendarId === item.calendarId) return false;
    this.setPending(edit, entry);
    if (edit.action === 'move') {
      this.itemMoved.emit({ item, span: edit.span, calendarId });
    } else if (!('point' in edit.span)) {
      this.itemResized.emit({ item, span: edit.span });
    }
    return true;
  }

  private setPending(edit: PlannerEdit<T>, entry: PlannerEntry<T>): void {
    clearTimeout(this._pendingTimer);
    this._pending.set({ edit, entry });
    this._pendingTimer = setTimeout(() => {
      this.clearPending();
      this.announceAnswer();
    }, LINGER_MS);
  }

  /** Announces where a confirmed keyboard edit left its item: at a new place, also when it takes long, or unchanged. */
  private announceAnswer(): void {
    const unanswered = this._unanswered;
    if (!unanswered) return;
    const { edit, entry } = unanswered;
    const entries = this.entries();
    // An app may replace the item, as when one occurrence is split off its series.
    const now =
      entries.find(e => e.item.id === entry.item.id) ??
      entries.find(e => e.item.title === entry.item.title && spansEqual(e.span, edit.span));
    if (!now) return;
    if (!spansEqual(now.span, entry.span) || now.item.calendarId !== entry.item.calendarId) {
      this._unanswered = null;
      this.announcement.set(
        this.i18n[edit.action === 'move' ? 'planner_moved' : 'planner_resized']({
          title: entry.item.title || this.i18n['planner_untitled'](),
          range: this.spanLabel(now.span),
        })
      );
    } else if (!unanswered.cancelled) {
      unanswered.cancelled = true;
      this.announcement.set(this.i18n['planner_editCancelled']());
    }
  }

  /** A span with its days, for announcements. */
  private spanLabel(span: PlannerSpan): string {
    return formatSpan(span, this.appliedLocale(), this.appliedTimeZone(), this.timeFormat());
  }

  private clearPending(): void {
    clearTimeout(this._pendingTimer);
    this._pending.set(null);
  }

  private emitSlotClick(hit: Hit): void {
    const tz = this.appliedTimeZone();
    const date = this.dateOf(hit);
    if (!date) return;
    if (hit.area === 'time') {
      const slot = this._slotMinutes();
      const first = this.visibleStart();
      const minute = first + Math.floor((hit.minute - first) / slot) * slot;
      const span = wallClockSpan(date, minute, minute + slot, tz);
      if (!span) return;
      this.slotClicked.emit({
        start: span.start,
        end: span.end,
        calendarId: this.calendarOf(hit),
      });
      return;
    }
    this.slotClicked.emit({
      start: date,
      end: date.add({ days: 1 }),
      calendarId: this.calendarOf(hit),
    });
  }

  // ---- Keyboard interaction -------------------------------------------------------------------

  protected onSlotKeydown(event: KeyboardEvent, column: number, minute: number): void {
    const slot = this._slotMinutes();
    const columns = this.columns().length;
    const first = this.visibleStart();
    const last = first + Math.floor((this.visibleMinutes() - 1) / slot) * slot;
    const page = Math.max(1, Math.round(60 / slot)) * slot;
    let next: { column: number; minute: number } | null = null;
    switch (this.inlineKey(event)) {
      case 'ArrowUp':
        next = { column, minute: Math.max(first, minute - slot) };
        break;
      case 'ArrowDown':
        next = { column, minute: Math.min(last, minute + slot) };
        break;
      case 'ArrowLeft':
        next = { column: Math.max(0, column - 1), minute };
        break;
      case 'ArrowRight':
        next = { column: Math.min(columns - 1, column + 1), minute };
        break;
      case 'Home':
        next = { column, minute: first };
        break;
      case 'End':
        next = { column, minute: last };
        break;
      case 'PageUp':
        next = { column, minute: Math.max(first, minute - page) };
        break;
      case 'PageDown':
        next = { column, minute: Math.min(last, minute + page) };
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const selection = this._keyboardSelection();
        if (selection) {
          const edit = this.guard(this.keyboardSelectionEdit(selection));
          if (edit) {
            this._keyboardSelection.set(null);
            this.rangeSelected.emit(slotEvent(edit));
          } else {
            this.dropKeyboardSelection();
          }
        } else {
          this.emitSlotClick({ area: 'time', column, minute });
        }
        return;
      }
      case 'Escape':
        this.dropKeyboardSelection();
        return;
      default:
        return;
    }
    event.preventDefault();
    const direction = next.minute < minute || event.key === 'End' ? -1 : 1;
    next.minute =
      this.existingSlot(next.column, next.minute, direction) ??
      this.existingSlot(next.column, next.minute, direction === 1 ? -1 : 1) ??
      minute;
    if (
      event.shiftKey &&
      !this.readonly() &&
      next.column === column &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      const selection = this._keyboardSelection();
      const from = selection?.column === column ? selection.from : minute;
      this.extendKeyboardSelection({ column, from, to: next.minute });
    } else {
      this.dropKeyboardSelection();
    }
    this.focusedSlot.set(next);
    this.focusLater(`[data-time-col="${next.column}"] [data-slot="${next.minute}"]`);
  }

  /** Selects a range from the keyboard and announces it, or that a feature refuses it. */
  private extendKeyboardSelection(selection: { column: number; from: number; to: number }): void {
    this._keyboardSelection.set(selection);
    const edit = this.keyboardSelectionEdit(selection);
    if (!edit) return;
    const allowed = this.guard(edit);
    this.announcement.set(
      this.i18n[allowed ? 'planner_selected' : 'planner_selectionNotAllowed']({
        range: this.spanLabel((allowed ?? edit).span),
      })
    );
  }

  private dropKeyboardSelection(): void {
    if (!this._keyboardSelection()) return;
    this._keyboardSelection.set(null);
    this.announcement.set(this.i18n['planner_selectionCleared']());
  }

  private keyboardSelectionEdit(selection: {
    column: number;
    from: number;
    to: number;
  }): PlannerEdit<T> | null {
    const date = this.columns()[selection.column]?.date;
    if (!date) return null;
    const tz = this.appliedTimeZone();
    const lo = Math.min(selection.from, selection.to);
    const hi = Math.max(selection.from, selection.to) + this._slotMinutes();
    const span = wallClockSpan(date, lo, hi, tz);
    const calendarId = this.columns()[selection.column]?.calendarId;
    return span && { action: 'create', span, calendarId };
  }

  /** Arrow keys over days: the all-day row, month grid and year view. */
  protected onDayKeydown(
    event: KeyboardEvent,
    date: Temporal.PlainDate,
    calendarId?: string
  ): void {
    const week = this.view() === 'month' || this.view() === 'year' ? 7 : 0;
    const key = this.inlineKey(event);
    if (calendarId && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      const columns = this.columns();
      const index = columns.findIndex(c => c.date.equals(date) && c.calendarId === calendarId);
      const target = index < 0 ? undefined : columns[index + (key === 'ArrowRight' ? 1 : -1)];
      if (target?.calendarId) {
        event.preventDefault();
        this.focusedDate.set(target.date);
        this.focusLater(
          `[data-day="${target.date}"][data-calendar="${cssEscape(target.calendarId)}"]`
        );
        return;
      }
      // Past the edge, step a day and enter it at its first or last calendar.
      calendarId = (key === 'ArrowRight' ? columns[0] : columns.at(-1))?.calendarId;
    }
    let next: Temporal.PlainDate | null = null;
    let direction: 1 | -1 | null = null;
    switch (key) {
      case 'ArrowLeft':
        next = date.subtract({ days: 1 });
        break;
      case 'ArrowRight':
        next = date.add({ days: 1 });
        break;
      case 'ArrowUp':
        next = week ? date.subtract({ days: week }) : null;
        break;
      case 'ArrowDown':
        next = week ? date.add({ days: week }) : null;
        break;
      case 'Home':
        next = this.view() === 'year' ? date.with({ day: 1 }) : startOfWeek(date, this._firstDay());
        direction = 1;
        break;
      case 'End':
        next =
          this.view() === 'year'
            ? date.with({ day: date.daysInMonth })
            : startOfWeek(date, this._firstDay()).add({ days: 6 });
        direction = -1;
        break;
      case 'PageUp':
        next = date.subtract({ months: 1 });
        break;
      case 'PageDown':
        next = date.add({ months: 1 });
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.view() === 'year' || (event.altKey && this.view() === 'month'))
          this.onDayClick(date);
        else this.slotClicked.emit({ start: date, end: date.add({ days: 1 }), calendarId });
        return;
      default:
        return;
    }
    if (!next) return;
    event.preventDefault();
    const hidden = this._hidden();
    direction ??= Temporal.PlainDate.compare(next, date) >= 0 ? 1 : -1;
    for (
      let guard = 0;
      guard < 7 && hidden.has(next.dayOfWeek) && this.view() !== 'year';
      guard++
    ) {
      next = next.add({ days: direction });
    }
    const { start, end } = this.range();
    if (Temporal.PlainDate.compare(next, start) < 0 || Temporal.PlainDate.compare(next, end) >= 0) {
      this.date.set(next);
    }
    this.focusedDate.set(next);
    const day = next.toString();
    this.focusLater(
      `[data-day="${day}"]${calendarId ? `[data-calendar="${cssEscape(calendarId)}"]` : ''}, [data-day="${day}"]`
    );
  }

  /** Shift+Arrow previews a move and Shift+Alt+Arrow a resize of the focused item; Enter emits it. */
  protected onItemKeydown(event: KeyboardEvent, view: PlannerItemView<T>): void {
    const pending = this._keyboardEdit();
    const editing = pending?.entry.item.id === view.entry.item.id ? pending : null;
    if (editing && (event.key === 'Enter' || event.key === 'Escape')) {
      event.preventDefault();
      if (event.key === 'Escape') this.cancelKeyboardEdit(true);
      else this.confirmKeyboardEdit();
      return;
    }
    const action = view.entry.definition.keyActions?.[keyCombination(event)];
    if (action) {
      event.preventDefault();
      this.itemActionTriggered.emit({ item: view.entry.item, action });
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.itemClicked.emit({ item: view.entry.item, event });
      return;
    }
    if (view.placement === 'agenda') {
      const plain = !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
      if (plain && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        this.focusAgendaSibling(
          event.currentTarget as HTMLElement,
          event.key === 'ArrowDown' ? 1 : -1
        );
      }
      return;
    }
    if (!event.shiftKey || !event.key.startsWith('Arrow') || this.readonly()) return;
    const entry = editing?.entry ?? view.entry;
    const span = editing?.span ?? entry.span;
    const tz = this.appliedTimeZone();
    const snap = this._snapMinutes();
    const key = this.inlineKey(event);
    const vertical = key === 'ArrowUp' || key === 'ArrowDown';
    const sign = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1;
    const inTimeGrid = !('allDay' in span && span.allDay) && !isAllDayEntry({ ...entry, span });
    const dayStep = vertical ? (this.view() === 'month' ? 7 : 0) : 1;
    let next: PlannerSpan;
    let moved = editing?.moved ?? false;
    if (event.altKey) {
      if (!view.resizable || 'point' in span) return;
      if (span.allDay) {
        if (vertical && this.view() !== 'month') return;
        const end = span.end.add({ days: sign * (dayStep || 1) });
        if (Temporal.PlainDate.compare(end, span.start) <= 0) return;
        next = { ...span, end };
      } else {
        const end =
          inTimeGrid && vertical && this.isTimeView()
            ? span.end.add({ minutes: sign * snap })
            : span.end.add({ days: sign * (dayStep || 1) });
        if (Temporal.ZonedDateTime.compare(end, span.start) <= 0) return;
        next = { ...span, end };
      }
    } else {
      if (!view.movable) return;
      if (inTimeGrid && vertical && this.isTimeView()) {
        next = shiftSpanMinutes(span, sign * snap);
      } else {
        const days = sign * (dayStep || (vertical ? 0 : 1));
        if (!days) return;
        next = shiftSpanDays(span, days);
      }
      moved = true;
    }
    event.preventDefault();
    const calendarId = editing?.calendarId ?? entry.item.calendarId;
    const edit = this.guard({
      action: moved ? 'move' : 'resize',
      item: entry.item,
      span: next,
      calendarId,
    });
    this._morePopover()?.hide();
    this._keyboardEdit.set({ entry, span: next, calendarId, moved, edit });
    const title = entry.item.title || this.i18n['planner_untitled']();
    this.announcement.set(
      edit
        ? this.i18n['planner_preview']({
            title,
            range: this.spanLabel(edit.span),
          })
        : this.i18n['planner_notAllowed']({ title })
    );
    const target = spanDays(next, tz).start;
    if (
      Temporal.PlainDate.compare(target, this.range().start) < 0 ||
      Temporal.PlainDate.compare(target, this.range().end) >= 0
    ) {
      this.date.set(target);
    }
    this.focusItem(entry.item.id);
  }

  /** Emits the previewed keyboard edit, or announces why it can't be placed. */
  private confirmKeyboardEdit(): void {
    const editing = this._keyboardEdit();
    if (!editing) return;
    const title = editing.entry.item.title || this.i18n['planner_untitled']();
    if (!editing.edit) {
      this.announcement.set(this.i18n['planner_notAllowed']({ title }));
      return;
    }
    const edit = editing.edit;
    this._keyboardEdit.set(null);
    if (this.commit(edit, editing.entry)) {
      this._unanswered = { edit, entry: editing.entry, cancelled: false };
    } else {
      this.announcement.set(this.i18n['planner_editCancelled']());
    }
    this.focusItem(editing.entry.item.id);
  }

  /** Drops the previewed keyboard edit. */
  private cancelKeyboardEdit(announce: boolean): void {
    const editing = this._keyboardEdit();
    if (!editing) return;
    this._keyboardEdit.set(null);
    if (announce) this.announcement.set(this.i18n['planner_editCancelled']());
    this.focusItem(editing.entry.item.id);
  }

  /** Drops a keyboard preview when focus leaves the planner. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.element.nativeElement.contains(next)) this.cancelKeyboardEdit(false);
  }

  /** Focuses the focused item again when the next render replaces its element, as after a move. */
  private keepItemFocus(): void {
    const active = this._document.activeElement;
    const id = active?.closest<HTMLElement>('[data-item-id]')?.dataset['itemId'];
    if (id === undefined || !this.element.nativeElement.contains(active)) return;
    afterNextRender(
      () => {
        if (!active?.isConnected) this.focusItem(id);
      },
      { injector: this.injector }
    );
  }

  /** Focuses an item, or its keyboard preview when the item itself is out of view. */
  private focusItem(id: string): void {
    const escaped = cssEscape(id);
    this.focusLater(
      `[data-item-id="${escaped}"]:not([data-ghost])`,
      `[data-item-id="${escaped}"][data-ghost]`
    );
  }

  /** The key with the horizontal arrows swapped in right-to-left layouts, so Right always means later. */
  private inlineKey(event: KeyboardEvent): string {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return event.key;
    if (!isRtl(this.element.nativeElement)) return event.key;
    return event.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  }

  /** The first match outside the neighbouring pages, which can repeat its days and items. */
  private findShown(selector: string): HTMLElement | undefined {
    const matches = this.element.nativeElement.querySelectorAll<HTMLElement>(selector);
    return Array.from(matches).find(match => !match.closest('[inert]'));
  }

  /** Focuses the first selector that matches now, and again after the next render if it was replaced. */
  private focusLater(...selectors: string[]): void {
    const host = this.element.nativeElement;
    const find = () => selectors.map(selector => this.findShown(selector)).find(Boolean) ?? null;
    find()?.focus();
    afterNextRender(
      () => {
        const target = find();
        if (target && host.ownerDocument.activeElement !== target) target.focus();
      },
      { injector: this.injector }
    );
  }

  // ---- Effects ---------------------------------------------------------------------------------

  private shownScroller(): HTMLElement | null {
    const scrollers = this._timeScrollers().map(({ nativeElement }) => nativeElement);
    return scrollers.find(scroller => !scroller.closest('[inert]')) ?? null;
  }

  /**
   * Scrolls the time grid to `scrollTime` when the day or week view opens, and again when the visible range changes
   * while the grid is still where it was put. Neighbouring pages show the same hours.
   */
  private scrollToTimeOnOpen(): void {
    let lastScroller: HTMLElement | null = null;
    let lastView: PlannerView | null = null;
    let lastTop = 0;
    /** Where the user left the shown page, for the page that replaces it. */
    let top = 0;
    const placed = new WeakSet<HTMLElement>();
    /** An earlier page starts at its last day and a later one at its first, so that days follow each other. */
    const placeBeside = (scroller: HTMLElement, shown: HTMLElement) => {
      placed.add(scroller);
      const earlier = Number(scroller.dataset['page']) < Number(shown.dataset['page']);
      const end = (scroller.scrollWidth - scroller.clientWidth) * (isRtl(scroller) ? -1 : 1);
      scroller.scrollLeft = earlier ? end : 0;
    };
    const position = () => {
      const view = this.view();
      const scroller = this.shownScroller();
      const opened = !lastScroller || view !== lastView;
      const body = scroller?.querySelector<HTMLElement>('[data-time-body]');
      if (!scroller || !body) {
        lastScroller = scroller;
        return;
      }
      if (lastScroller !== scroller) {
        if (!opened) {
          if (lastScroller?.isConnected && !placed.has(scroller)) {
            placeBeside(scroller, lastScroller);
          }
          scroller.scrollTop = top;
        }
        scroller.addEventListener(
          'scroll',
          () => {
            if (scroller === lastScroller) top = scroller.scrollTop;
          },
          { passive: true }
        );
      }
      placed.add(scroller);
      lastScroller = scroller;
      // Fewer all-day rows leave less to scroll, which moves the grid without the user.
      const untouched = Math.min(lastTop, scroller.scrollHeight - scroller.clientHeight);
      if (!opened && Math.abs(scroller.scrollTop - untouched) > 1) return;
      lastView = view;
      const minute = timeMinutes(this.scrollTime());
      const ratio = (minute - this.visibleStart()) / this.visibleMinutes();
      scroller.scrollTop = Math.max(0, ratio * body.offsetHeight - 8);
      top = lastTop = scroller.scrollTop;
    };
    const alignNeighbours = () => {
      const shown = this.shownScroller();
      if (!shown) return;
      for (const { nativeElement } of this._timeScrollers()) {
        if (nativeElement === shown) continue;
        nativeElement.scrollTop = shown.scrollTop;
        if (!this.swiping() || !placed.has(nativeElement)) placeBeside(nativeElement, shown);
      }
    };
    afterRenderEffect({
      write: () => {
        this.view();
        this.range();
        this._timeScrollers();
        untracked(position);
      },
    });
    afterRenderEffect({
      write: () => {
        this.range();
        this._timeScrollers();
        this.swiping();
        this._scrollerSize();
        this.columnTemplate();
        untracked(alignNeighbours);
      },
    });
  }

  private measureSidewaysScroll(): void {
    afterRenderEffect({
      earlyRead: () => {
        this._scrollerSize();
        this._headSizes();
        this.columnTemplate();
        const scroller = this._timeScrollers()[0]?.nativeElement;
        return !!scroller && scroller.scrollWidth > scroller.clientWidth;
      },
      write: scrolls => this.scrollsSideways.set(scrolls()),
    });
  }

  /** Fits each month's lane limit to its row height, again whenever that height changes. */
  private measureMonthLanes(): void {
    const sizes = elementsSizesSignal(this._monthElements);
    const printing = signal(false);
    const print = this._document.defaultView?.matchMedia('print');
    const onPrint = () => {
      printing.set(!!print?.matches);
      // The paper is drawn right after this event, before a scheduled render.
      this._appRef.tick();
    };
    print?.addEventListener('change', onPrint);
    this._destroyRef.onDestroy(() => print?.removeEventListener('change', onPrint));
    afterRenderEffect({
      earlyRead: () => {
        sizes();
        printing();
        return this._monthElements().map(({ nativeElement }) => {
          const pane = this.paneOf(Number(nativeElement.dataset['page']));
          pane.noItems.weeks();
          const week = nativeElement.querySelector<HTMLElement>('[data-month-week]');
          if (!week) return null;
          const styles = getComputedStyle(week);
          const lane = this.lengthPx(styles, '--jig-planner-lane-height') || 22;
          const header = this.lengthPx(styles, '--jig-planner-month-day-header') || 28;
          // The "+N more" button is at least 24px high, a little more than a lane.
          const space = week.clientHeight - header - Math.max(0, 24 - lane);
          const lanes = Math.max(1, Math.floor(space / lane));
          return { pane, lanes };
        });
      },
      write: fits => {
        for (const fit of fits()) fit?.pane.fitLanes.set(fit.lanes);
      },
    });
  }

  /** A custom property's length in pixels; accepts `px`, `rem` and `em`. */
  private lengthPx(styles: CSSStyleDeclaration, property: string): number {
    const raw = styles.getPropertyValue(property).trim();
    const value = parseFloat(raw);
    if (!Number.isFinite(value)) return 0;
    if (raw.endsWith('rem')) {
      return value * parseFloat(getComputedStyle(this._document.documentElement).fontSize || '16');
    }
    if (raw.endsWith('em')) return value * parseFloat(styles.fontSize || '16');
    return value;
  }

  private warnOnce(key: string, message: string, error?: unknown): void {
    if (!isDevMode() || this._warned.has(key)) return;
    this._warned.add(key);
    console.warn(`[jig-planner] ${message}`, ...(error ? [error] : []));
  }
}

/** A timed span between two wall-clock minutes, or `null` when the clocks skip all of it. */
function wallClockSpan(
  date: Temporal.PlainDate,
  from: number,
  to: number,
  timeZone: string,
  endDate = date
): Extract<PlannerSpan, { allDay: false }> | null {
  const start = wallClock(date, from, timeZone);
  const end = wallClock(endDate, Math.min(to, MINUTES_PER_DAY), timeZone);
  return Temporal.ZonedDateTime.compare(end, start) > 0 ? { allDay: false, start, end } : null;
}

function rangesEqual(a: DayRange, b: DayRange): boolean {
  return a.start.equals(b.start) && a.end.equals(b.end);
}

function columnAt(element: HTMLElement, x: number, count: number): number {
  const rect = element.getBoundingClientRect();
  const fromLeft = (x - rect.left) / Math.max(1, rect.width);
  const ratio = isRtl(element) ? 1 - fromLeft : fromLeft;
  return Math.min(count - 1, Math.max(0, Math.floor(ratio * count)));
}

/** The wall-clock minute of an instant relative to the start of `date`; may be negative or above 1440. */
function minuteOfDayUnclamped(
  instant: Temporal.ZonedDateTime,
  date: Temporal.PlainDate,
  timeZone: string
): number {
  const local = instant.withTimeZone(timeZone).toPlainDateTime();
  return date.toPlainDateTime().until(local, { largestUnit: 'hours' }).total({ unit: 'minutes' });
}

function shiftSpanMinutes<S extends PlannerSpan>(span: S, minutes: number): S {
  if ('point' in span) return { point: span.point.add({ minutes }) } as S;
  if (span.allDay) return span;
  return { ...span, start: span.start.add({ minutes }), end: span.end.add({ minutes }) } as S;
}

function spanStart(span: PlannerSpan): number {
  if ('point' in span) return span.point.epochMilliseconds;
  if (span.allDay) return -Infinity;
  return span.start.epochMilliseconds;
}

function optionalNumberAttribute(value: unknown): number | undefined {
  const number = numberAttribute(value);
  return Number.isNaN(number) ? undefined : number;
}

function slotEvent(edit: PlannerEdit): PlannerSlotEvent {
  const span = edit.span as PlannerRangeSpan;
  return { start: span.start, end: span.end, calendarId: edit.calendarId };
}

function cssEscape(value: string): string {
  return typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(value) : value.replace(/"/g, '\\"');
}
