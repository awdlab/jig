export const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const;

export type Month = (typeof MONTHS)[number];

export const WEEK_DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

/** Days the calendar refuses: a list compared by day, or a predicate that returns `true` for a disabled day. */
export type CalendarDisabledDates = readonly Date[] | ((date: Date) => boolean) | null;

export type DayModel = {
  date: number;
  /**
   * -1 = previous month, 0 = current month, 1 = next month
   */
  monthOffset: number;
};

export type DayTemplateType = {
  $implicit: {
    date: number;
    selected: boolean;
    today: boolean;
    fromOtherMonth: boolean;
    /** Whether the day lies outside the calendar's min/max bounds or is in its `disabledDates`, so it cannot be selected. */
    disabled: boolean;
  };
};

export type WeekDayTemplateType = {
  $implicit: {
    weekDay: WeekDay;
    translation: string;
  };
};

export type MonthTemplateType = {
  $implicit: {
    month: Month;
    change: (newMonth: Month) => void;
  };
};

export type TimeTemplateType = {
  $implicit: {
    time: Date | null;
    showSeconds: boolean;
    change: (newTime: Date | null) => void;
  };
};

export type YearTemplateType = {
  $implicit: {
    year: number;
    change: (newYear: number) => void;
  };
};
