import { JigError } from '@awdlab/jig/utils';

import { RECURRENCE_WEEKDAYS, recurrenceRuleErrors } from './types';
import type {
  RecurrenceDate,
  RecurrenceDayKind,
  RecurrenceFrequency,
  RecurrenceNth,
  RecurrencePattern,
  RecurrenceRule,
  RecurrenceWeekday,
} from './types';

export type ParseRRuleOptions = {
  /** Start used when the text has no DTSTART line. */
  start?: RecurrenceDate;
  /** Maps a TZID Temporal does not know (e.g. a Windows zone name) to an IANA id, or null. */
  resolveTimeZone?: (tzid: string) => string | null;
};
export type ParseRRuleResult =
  | { ok: true; rule: RecurrenceRule }
  | { ok: false; unsupported: readonly string[] };

const FREQS: Record<string, RecurrenceFrequency> = {
  HOURLY: 'hourly',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
};
const KNOWN_PARTS = new Set([
  'FREQ',
  'INTERVAL',
  'BYDAY',
  'BYMONTHDAY',
  'BYMONTH',
  'BYSETPOS',
  'COUNT',
  'UNTIL',
  'WKST',
]);
const NTHS: readonly number[] = [1, 2, 3, 4, -1];
const KIND_DAYS: Record<'weekday' | 'weekendDay', readonly RecurrenceWeekday[]> = {
  weekday: ['mo', 'tu', 'we', 'th', 'fr'],
  weekendDay: ['sa', 'su'],
};

const pad = (n: number, len = 2) => String(n).padStart(len, '0');
const dateText = (d: Temporal.PlainDate | Temporal.ZonedDateTime) =>
  `${pad(d.year, 4)}${pad(d.month)}${pad(d.day)}`;
const timeText = (d: Temporal.ZonedDateTime) => `T${pad(d.hour)}${pad(d.minute)}${pad(d.second)}`;
const day = (w: RecurrenceWeekday) => w.toUpperCase();
function fail(msg: string, ...ctx: unknown[]): never {
  throw new JigError('recurrenceInput', msg, ...ctx);
}

/** Runs a Temporal call and turns its RangeError (bad date, unknown zone) into a JigError. */
function guard<T>(msg: string, ctx: unknown, fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    if (e instanceof RangeError) return fail(msg, ctx, e.message);
    throw e;
  }
}
const REJECT = { overflow: 'reject' } as const;

/** Serializes a rule to a DTSTART line plus, for a recurring rule, an RRULE line. */
export function toRRule(rule: RecurrenceRule): string {
  const errors = recurrenceRuleErrors(rule);
  if (errors.length) fail('Invalid recurrence rule.', errors);

  const { start, freq, interval, byDay, pattern, end, weekStart } = rule;
  let dtstart: string;
  if (start instanceof Temporal.PlainDate) dtstart = `DTSTART;VALUE=DATE:${dateText(start)}`;
  else if (start.timeZoneId === 'UTC') dtstart = `DTSTART:${dateText(start)}${timeText(start)}Z`;
  else dtstart = `DTSTART;TZID=${start.timeZoneId}:${dateText(start)}${timeText(start)}`;
  if (!freq) return dtstart;

  const parts = [`FREQ=${freq.toUpperCase()}`];
  if (interval && interval !== 1) parts.push(`INTERVAL=${interval}`);
  if (byDay?.length) parts.push(`BYDAY=${byDay.map(day).join(',')}`);
  const hasYearlyParts = freq === 'yearly' && Boolean(pattern || rule.month);
  if (hasYearlyParts) parts.push(`BYMONTH=${rule.month ?? start.month}`);
  const shape = pattern ?? (hasYearlyParts ? { byMonthDay: start.day } : undefined);
  if (shape) {
    if ('byMonthDay' in shape) parts.push(`BYMONTHDAY=${shape.byMonthDay}`);
    else if (shape.day === 'weekday' || shape.day === 'weekendDay') {
      parts.push(`BYDAY=${KIND_DAYS[shape.day].map(day).join(',')}`, `BYSETPOS=${shape.nth}`);
    } else parts.push(`BYDAY=${shape.nth}${day(shape.day)}`);
  }
  if (end && 'count' in end) parts.push(`COUNT=${end.count}`);
  else if (end) {
    const { until } = end;
    parts.push(
      `UNTIL=${
        until instanceof Temporal.PlainDate
          ? dateText(until)
          : `${dateText(until.withTimeZone('UTC'))}${timeText(until.withTimeZone('UTC'))}Z`
      }`
    );
  }
  if (weekStart && weekStart !== 'mo') parts.push(`WKST=${day(weekStart)}`);
  return `${dtstart}\nRRULE:${parts.join(';')}`;
}

const DATE_RE = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?$/;

function parseWeekday(text: string): RecurrenceWeekday | undefined {
  const w = text.toLowerCase() as RecurrenceWeekday;
  return RECURRENCE_WEEKDAYS.includes(w) ? w : undefined;
}

const isKnownZone = (id: string) => {
  try {
    Temporal.Now.zonedDateTimeISO(id);
    return true;
  } catch {
    return false;
  }
};

/** Parses a DTSTART line; returns the start or the unsupported descriptor. */
function parseStart(
  line: string,
  resolve?: ParseRRuleOptions['resolveTimeZone']
): RecurrenceDate | string {
  const colon = line.indexOf(':');
  if (colon < 0) return fail('Malformed DTSTART.', line);
  const params = line.slice(0, colon).split(';').slice(1);
  const m = DATE_RE.exec(line.slice(colon + 1).trim());
  if (!m) return fail('Malformed DTSTART.', line);
  const [year, month, dayNum, hour, minute, second] = m.slice(1, 7).map(Number) as [
    number,
    number,
    number,
    number | undefined,
    number | undefined,
    number | undefined,
  ];
  const tzid = params.find(p => p.toUpperCase().startsWith('TZID='))?.slice(5);

  const bad = 'Invalid DTSTART.';
  if (m[4] === undefined) {
    return guard(bad, line, () => Temporal.PlainDate.from({ year, month, day: dayNum }, REJECT));
  }
  const fields = { year, month, day: dayNum, hour, minute, second };
  const zoned = (timeZone: string) =>
    guard(bad, line, () => Temporal.ZonedDateTime.from({ ...fields, timeZone }, REJECT));
  if (m[7]) return zoned('UTC');
  if (!tzid) return 'DTSTART (floating)';
  if (isKnownZone(tzid)) return zoned(tzid);
  const iana = resolve?.(tzid);
  if (!iana || !isKnownZone(iana)) return `DTSTART;TZID=${tzid}`;
  return zoned(iana);
}

function parseUntil(text: string, start: RecurrenceDate): RecurrenceDate {
  const m = DATE_RE.exec(text);
  if (!m) return fail('Malformed UNTIL.', text);
  const [year, month, dayNum, hour, minute, second] = m.slice(1, 7).map(Number) as [
    number,
    number,
    number,
    number | undefined,
    number | undefined,
    number | undefined,
  ];
  const date = guard('Invalid UNTIL.', text, () =>
    Temporal.PlainDate.from({ year, month, day: dayNum }, REJECT)
  );
  if (start instanceof Temporal.PlainDate) return date;
  if (hour === undefined) {
    return date.toZonedDateTime({ timeZone: start.timeZoneId, plainTime: start.toPlainTime() });
  }
  const fields = { year, month, day: dayNum, hour, minute, second };
  return guard('Invalid UNTIL.', text, () =>
    m[7]
      ? Temporal.ZonedDateTime.from({ ...fields, timeZone: 'UTC' }, REJECT).withTimeZone(
          start.timeZoneId
        )
      : Temporal.ZonedDateTime.from({ ...fields, timeZone: start.timeZoneId }, REJECT)
  );
}

/** Maps a BYDAY list to one weekday or the exact weekday / weekend-day set, else undefined. */
function dayKind(byDay: readonly { nth?: number; weekday: RecurrenceWeekday }[]) {
  if (byDay.length === 1) return byDay[0]!.weekday;
  if (byDay.some(d => d.nth !== undefined)) return undefined;
  const days = new Set(byDay.map(d => d.weekday));
  if (days.size !== byDay.length) return undefined;
  const isSet = (set: readonly RecurrenceWeekday[]) =>
    days.size === set.length && set.every(w => days.has(w));
  if (isSet(KIND_DAYS.weekday)) return 'weekday';
  return isSet(KIND_DAYS.weekendDay) ? 'weekendDay' : undefined;
}

/** Parses DTSTART/RRULE text; unsupported constructs are reported instead of silently dropped. */
export function parseRRule(text: string, options: ParseRRuleOptions = {}): ParseRRuleResult {
  const unsupported: string[] = [];
  let start: RecurrenceDate | undefined;
  let rrule: string | undefined;
  let dtstartSeen = false;

  for (const raw of text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^DTSTART[;:]/i.test(line)) {
      const parsed = parseStart(line, options.resolveTimeZone);
      if (dtstartSeen) unsupported.push('DTSTART (multiple)');
      else if (typeof parsed === 'string') unsupported.push(parsed);
      else start = parsed;
      dtstartSeen = true;
    } else if (/^RRULE:/i.test(line)) {
      if (rrule !== undefined) unsupported.push('RRULE (multiple)');
      else rrule = line.slice(6);
    } else unsupported.push(line.split(/[;:]/)[0]!.toUpperCase());
  }
  if (!dtstartSeen) start = options.start;
  if (!start && !unsupported.length) {
    return fail('Missing DTSTART and no start option given.', text);
  }

  const values = new Map<string, string>();
  for (const part of rrule?.split(';') ?? []) {
    const eq = part.indexOf('=');
    const key = (eq < 0 ? part : part.slice(0, eq)).toUpperCase();
    const value = eq < 0 ? '' : part.slice(eq + 1);
    if (!value) fail('Malformed RRULE part.', part);
    if (!KNOWN_PARTS.has(key)) unsupported.push(key);
    else if (values.has(key)) unsupported.push(`${key} (multiple)`);
    else values.set(key, value);
  }
  if (rrule !== undefined && !values.has('FREQ')) fail('RRULE requires FREQ.', rrule);

  if (rrule === undefined) {
    return start && !unsupported.length
      ? { ok: true, rule: { start } }
      : { ok: false, unsupported };
  }
  // An unsupported DTSTART has no start; scan the parts against a stand-in so the list is complete.
  const scanStart = start ?? Temporal.PlainDate.from('2000-01-01');

  const freqText = values.get('FREQ')!.toUpperCase();
  const freq = FREQS[freqText];
  if (!freq) unsupported.push('FREQ');

  const rule: RecurrenceRule = { start: scanStart, ...(freq && { freq }) };
  const mutable = rule as { -readonly [K in keyof RecurrenceRule]: RecurrenceRule[K] };

  const intervalText = values.get('INTERVAL');
  if (intervalText) {
    const interval = Number(intervalText);
    if (!Number.isInteger(interval) || interval < 1) fail('Malformed INTERVAL.', intervalText);
    if (interval !== 1) mutable.interval = interval;
  }

  const byDay = values
    .get('BYDAY')
    ?.split(',')
    .map(t => {
      const m = /^([+-]?\d{1,2})?(MO|TU|WE|TH|FR|SA|SU)$/i.exec(t.trim());
      const weekday = m?.[2] && parseWeekday(m[2]);
      if (!m || !weekday) return fail('Malformed BYDAY.', values.get('BYDAY'));
      return { nth: m[1] ? Number(m[1]) : undefined, weekday };
    });
  const setPos = values.get('BYSETPOS');
  const monthDay = values.get('BYMONTHDAY');
  const monthText = values.get('BYMONTH');
  const periodic = freq === 'monthly' || freq === 'yearly';

  if (monthText) {
    const n = Number(monthText);
    if (freq === 'yearly' && Number.isInteger(n) && n >= 1 && n <= 12) mutable.month = n;
    else unsupported.push('BYMONTH');
  }

  if (freq === 'yearly' && !monthText) {
    for (const key of ['BYDAY', 'BYMONTHDAY', 'BYSETPOS'])
      if (values.has(key)) unsupported.push(key);
  } else if (freq === 'weekly' && byDay) {
    if (byDay.some(d => d.nth !== undefined)) unsupported.push('BYDAY');
    else if (new Set(byDay.map(d => d.weekday)).size !== byDay.length) {
      unsupported.push('BYDAY (duplicate)');
    } else mutable.byDay = byDay.map(d => d.weekday);
  } else if (periodic && byDay) {
    const [only] = byDay;
    const kind: RecurrenceDayKind | undefined = dayKind(byDay);
    const nth = only?.nth ?? (setPos ? Number(setPos) : undefined);
    if (only?.nth !== undefined && setPos) unsupported.push('BYSETPOS');
    else if (!kind) unsupported.push('BYDAY');
    else if (nth === undefined || !NTHS.includes(nth))
      unsupported.push(setPos ? 'BYSETPOS' : 'BYDAY');
    else mutable.pattern = { nth: nth as RecurrenceNth, day: kind } satisfies RecurrencePattern;
  } else if (byDay) unsupported.push('BYDAY');
  if (setPos && !(periodic && byDay)) unsupported.push('BYSETPOS');

  if (monthDay) {
    const n = Number(monthDay);
    if (periodic && !byDay && Number.isInteger(n) && ((n >= 1 && n <= 31) || n === -1)) {
      mutable.pattern = { byMonthDay: n };
    } else unsupported.push('BYMONTHDAY');
  }

  const count = values.get('COUNT');
  const until = values.get('UNTIL');
  if (count && until) fail('RRULE cannot have both COUNT and UNTIL.', rrule);
  if (count) {
    const n = Number(count);
    if (!Number.isInteger(n) || n < 1) fail('Malformed COUNT.', count);
    mutable.end = { count: n };
  } else if (until) mutable.end = { until: parseUntil(until, scanStart) };

  const wkst = values.get('WKST');
  if (wkst) {
    const w = parseWeekday(wkst);
    if (!w) fail('Malformed WKST.', wkst);
    else if (w !== 'mo') mutable.weekStart = w;
  }

  if (freq === 'hourly' && start instanceof Temporal.PlainDate) {
    unsupported.push('FREQ=HOURLY (date-only DTSTART)');
  }
  if (unsupported.length) return { ok: false, unsupported: [...new Set(unsupported)] };
  const errors = recurrenceRuleErrors(rule);
  if (errors.length) fail('Invalid recurrence rule.', errors);
  return { ok: true, rule };
}
