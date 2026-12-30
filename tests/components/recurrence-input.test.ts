import test, { expect, type Page } from '../helper/test';
import { JigMaskInputHarness, JigRecurrenceInputHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { useRtl } from '../helper/direction';
import { evalValue, expectOutput, loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';

test.use({ fakeClock: true });

const START = "Temporal.PlainDate.from('2026-12-16')";

/**
 * Loads a recurrence input binding each of `inputs`; outputs are logged as JSON. Inline unless `field`
 * is set; `label` wraps it in a labelled `jig-input-field`.
 */
async function load(
  page: Page,
  inputs: Record<string, unknown>,
  { field = false, label }: { field?: boolean; label?: string } = {}
) {
  await page.clock.setFixedTime(new Date('2026-12-16T12:00:00'));
  const bindings = Object.keys(inputs)
    .map(key => `[${key}]="inputs().${key}"`)
    .join(' ');
  const control = `<jig-recurrence-input [inline]="${!field}" ${bindings} (valueChange)="output('value', inputs().json($event))" (touchedChange)="output('touched', $event)" />`;
  const handle = await loadComponent(
    page,
    {
      // Rendered only once the inputs have landed, so no binding ever reads a missing input.
      template: `@if (inputs().json) { ${label ? `<jig-input-field label="${label}" style="width: 320px">${control}</jig-input-field>` : control} }`,
      imports: label ? ['recurrenceInput', 'inputField'] : ['recurrenceInput'],
    },
    { inputs: { ...inputs, json: evalValue('v => JSON.parse(JSON.stringify(v))') } }
  );
  return {
    handle,
    recurrence: new JigRecurrenceInputHarness(page.locator('jig-recurrence-input')),
  };
}

/** The `pattern` and `month` of every emitted value, so later start snapping doesn't affect them. */
async function patterns(handle: Awaited<ReturnType<typeof load>>['handle']) {
  const values = ((await handle.getOutputLog())['value'] ?? []) as Record<string, unknown>[];
  return values.map(({ pattern, month }) => ({ pattern, month }));
}

test('IO', async ({ page }, testInfo) => {
  const { handle, recurrence } = await load(page, { value: null });
  const start = '2026-12-16';
  const outputs: unknown[] = [];

  await recurrence.setFrequency('week');
  outputs.push({ start, freq: 'weekly', byDay: ['we'] });
  await expectOutput(handle, 'value', outputs);

  await recurrence.toggleWeekday('mo');
  outputs.push({ start, freq: 'weekly', byDay: ['mo', 'we'] });
  await expectOutput(handle, 'value', outputs);
  await recurrence.expectPreview(['Wed, Dec 16', 'Mon, Dec 21', 'Wed, Dec 23']);

  await recurrence.setInterval(2);
  outputs.push({ start, freq: 'weekly', interval: 2, byDay: ['mo', 'we'] });
  await expectOutput(handle, 'value', outputs);
  await recurrence.expectPreview(['Wed, Dec 16', 'Mon, Dec 28', 'Wed, Dec 30']);

  await recurrence.interval.blur();
  await expectScreenshot(page, testInfo);
});

test('does not repeat restores', async ({ page }) => {
  const rule = {
    start: '2026-12-18',
    freq: 'weekly',
    interval: 2,
    byDay: ['mo', 'fr'],
    end: { count: 5 },
  };
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: ${START}, freq: 'weekly', interval: 2, byDay: ['mo', 'fr'], end: { count: 5 } })`
    ),
  });

  await recurrence.setFrequency('Does not repeat');
  await expectOutput(handle, 'value', [{ start: '2026-12-16' }]);
  await expect(recurrence.interval.locator).toHaveCount(0);

  await recurrence.setFrequency('week');
  await expectOutput(handle, 'value', [{ start: '2026-12-16' }, rule]);
  await recurrence.interval.expectValue('2');
  await recurrence.count.expectValue('5');
});

test('remembered pattern is dropped when the host sets a new value', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: ${START}, freq: 'weekly', interval: 2, byDay: ['mo', 'fr'], end: { count: 5 } })`
    ),
  });

  await recurrence.setFrequency('Does not repeat');
  await expectOutput(handle, 'value', [{ start: '2026-12-16' }]);
  await handle.setInputs({
    value: evalValue("({ start: Temporal.PlainDate.from('2026-12-17') })"),
  });
  await recurrence.start.expectVisible();

  await recurrence.setFrequency('week');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16' },
    { start: '2026-12-17', freq: 'weekly', byDay: ['th'] },
  ]);
});

test('restricted value shown as stored', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: Temporal.ZonedDateTime.from('2026-12-17T10:00[Europe/Berlin]'), freq: 'hourly' })`
    ),
  });

  await recurrence.frequency.expectSelectedItemText('hour');
  await recurrence.expectPreview([
    /^Thu, Dec 17, 10:00\sAM$/,
    /^Thu, Dec 17, 11:00\sAM$/,
    /^Thu, Dec 17, 12:00\sPM$/,
  ]);
  await recurrence.frequency.open();
  await recurrence.frequency.close();
  await recurrence.interval.focus();
  await recurrence.interval.blur();
  expect((await handle.getOutputLog())['value']).toBeUndefined();
});

test('restricted end mode shown as stored', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'], end: { count: 5 } })`),
    endModes: ['never'],
  });

  await recurrence.end('never').expectChecked(false);
  await recurrence.end('count').expectChecked();
  await recurrence.count.expectValue('5');
  expect(await handle.getOutputLog()).toEqual({});
});

test('mismatching import', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { byMonthDay: 20 } })`),
  });

  await recurrence.pattern('day').expectChecked();
  await recurrence.monthDay.expectSelectedItemText('20');
  await recurrence.nth.expectSelectedItemText('third');
  await recurrence.dayKind.expectSelectedItemText('Wednesday');
  expect(await handle.getOutputLog()).toEqual({});
});

test('pattern controls', async ({ page }) => {
  const { handle, recurrence } = await load(
    page,
    { value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { byMonthDay: 16 } })`) },
    { field: true }
  );
  await recurrence.open();

  await recurrence.pattern('day').expectChecked();
  await recurrence.monthDay.expectSelectedItemText('16');
  await recurrence.monthDay.expectDisabled(false);
  await recurrence.nth.expectSelectedItemText('third');
  await recurrence.dayKind.expectSelectedItemText('Wednesday');
  await recurrence.nth.expectDisabled();
  await recurrence.dayKind.expectDisabled();

  await recurrence.pattern('nth').click();
  await recurrence.nth.expectDisabled(false);
  await recurrence.monthDay.expectDisabled();
  await recurrence.setPatternSelect('dayKind', 'weekday');
  await recurrence.setPatternSelect('nth', 'last');
  await expect
    .poll(() => patterns(handle))
    .toEqual([
      { pattern: { nth: 3, day: 'we' } },
      { pattern: { nth: 3, day: 'weekday' } },
      { pattern: { nth: -1, day: 'weekday' } },
    ]);
  await recurrence.expectSummary('Every month on the last weekday');

  await recurrence.pattern('day').click();
  await recurrence.setPatternSelect('monthDay', 'last day');
  await expect
    .poll(async () => (await patterns(handle)).slice(3))
    .toEqual([{ pattern: { byMonthDay: 16 } }, { pattern: { byMonthDay: -1 } }]);
  await recurrence.expectSummary('Every month on the last day');
});

test('yearly pattern controls', async ({ page }, testInfo) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2026-12-31'), freq: 'monthly', pattern: { byMonthDay: 31 } })`
    ),
  });

  await recurrence.setFrequency('year');
  await expect.poll(() => patterns(handle)).toEqual([{ month: 12, pattern: { byMonthDay: 31 } }]);
  await recurrence.month.expectSelectedItemText('December');
  await recurrence.monthDay.expectSelectedItemText('31');

  await recurrence.setPatternSelect('month', 'February');
  await expect
    .poll(async () => (await patterns(handle)).at(-1))
    .toEqual({ month: 2, pattern: { byMonthDay: 29 } });
  await recurrence.monthDay.expectSelectedItemText('29');
  await recurrence.monthDay.open();
  await recurrence.monthDay.listBox.scroller.expectItemsTexts([
    ...Array.from({ length: 29 }, (_, i) => String(i + 1)),
    'last day',
  ]);
  await recurrence.monthDay.close();

  const nthMonth = recurrence.patternFields('nth').locator('.jig-recurrence-input-month');
  await expect(nthMonth).toHaveCount(1);
  await expect(recurrence.patternFields('nth').getByText('of', { exact: true })).toBeVisible();
  await recurrence.pattern('nth').click();
  await recurrence.setPatternSelect('nth', 'second');
  await recurrence.setPatternSelect('dayKind', 'Sunday');
  await recurrence.setPatternSelect('month', 'May');
  await expect
    .poll(async () => (await patterns(handle)).slice(2))
    .toEqual([
      { month: 12, pattern: { nth: -1, day: 'th' } },
      { month: 12, pattern: { nth: 2, day: 'th' } },
      { month: 12, pattern: { nth: 2, day: 'su' } },
      { month: 5, pattern: { nth: 2, day: 'su' } },
    ]);

  await recurrence.month.blur();
  await expectScreenshot(page, testInfo);
});

test('single pattern mode', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'] })`),
    patternModes: ['nth'],
  });

  await recurrence.setFrequency('month');
  await expect(recurrence.patternGroup).toHaveCount(0);
  await expect(recurrence.monthDay.locator).toHaveCount(0);
  await recurrence.nth.expectSelectedItemText('third');
  await recurrence.nth.expectDisabled(false);
  await recurrence.setFrequency('year');
  await expect
    .poll(() => patterns(handle))
    .toEqual([{ pattern: { nth: 3, day: 'we' } }, { month: 12, pattern: { nth: 3, day: 'we' } }]);
  await recurrence.month.expectSelectedItemText('December');
});

test('pattern radio names follow the selects', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { nth: 3, day: 'we' } })`),
  });

  await recurrence.setPatternSelect('nth', 'last');
  await expect(recurrence.pattern('nth').locator).toHaveAccessibleName('on the last Wednesday');
});

test('last day radio shows the word of its name', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { byMonthDay: -1 } })`),
  });

  await expect(recurrence.pattern('day').locator).toHaveAccessibleName('on the last day');
  await expect(recurrence.pattern('day').locator).toHaveText('on the');
  await recurrence.monthDay.expectSelectedItemText('last day');
  await expect(recurrence.patternGroup).toHaveAccessibleName('Pattern');
});

test('day kind options follow firstDayOfWeek', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { nth: 3, day: 'we' } })`),
    firstDayOfWeek: 'sunday',
  });

  await recurrence.dayKind.open();
  await recurrence.dayKind.listBox.scroller.expectItemsTexts([
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'weekday',
    'weekend day',
  ]);
});

test('readonly pattern selects', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'yearly', pattern: { byMonthDay: 16 } })`),
    readonly: true,
  });

  await recurrence.monthDay.expectReadonly();
  await recurrence.month.expectReadonly();
  await recurrence.pattern('nth').click();
  expect(await handle.getOutputLog()).toEqual({});
});

test('restricted pattern mode shown as stored', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { byMonthDay: 20 } })`),
    patternModes: ['nth'],
  });

  await expect(recurrence.patternGroup).toHaveCount(1);
  await recurrence.pattern('day').expectChecked();
  await recurrence.monthDay.expectSelectedItemText('20');
  expect(await handle.getOutputLog()).toEqual({});
});

test('start change keeps edited pattern and snaps', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['mo', 'we'] })`),
  });

  await recurrence.start.click();
  await recurrence.start.selectDay(17);
  await expectOutput(handle, 'value', [
    { start: '2026-12-21', freq: 'weekly', byDay: ['mo', 'we'] },
  ]);
});

const THIRD_WEDNESDAY = `({ start: ${START}, freq: 'monthly', pattern: { nth: 3, day: 'we' } })`;
const FIRST_MONDAY = { freq: 'monthly', pattern: { nth: 1, day: 'mo' } };

/** The `start` of every emitted value. */
async function starts(handle: Awaited<ReturnType<typeof load>>['handle']) {
  const values = ((await handle.getOutputLog())['value'] ?? []) as Record<string, unknown>[];
  return values.map(({ start }) => start);
}

test('pattern edit snaps the start', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(THIRD_WEDNESDAY) });

  await recurrence.setPatternSelect('nth', 'first');
  await recurrence.setPatternSelect('dayKind', 'Monday');
  await recurrence.setPatternSelect('nth', 'second');
  await expectOutput(handle, 'value', [
    { start: '2027-01-06', freq: 'monthly', pattern: { nth: 1, day: 'we' } },
    { start: '2027-01-04', ...FIRST_MONDAY },
    { start: '2027-01-11', freq: 'monthly', pattern: { nth: 2, day: 'mo' } },
  ]);
});

test('timed snap keeps the time of day', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: Temporal.ZonedDateTime.from('2026-12-16T10:30[Europe/Berlin]'), freq: 'monthly', pattern: { nth: 3, day: 'we' } })`
    ),
  });

  await recurrence.setPatternSelect('nth', 'first');
  await expectOutput(handle, 'value', [
    {
      start: '2027-01-06T10:30:00+01:00[Europe/Berlin]',
      freq: 'monthly',
      pattern: { nth: 1, day: 'we' },
    },
  ]);
});

test('snaps are measured from the anchor', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(THIRD_WEDNESDAY) });

  await recurrence.setPatternSelect('nth', 'second');
  await expect.poll(() => starts(handle)).toEqual(['2027-01-13']);
  await recurrence.setPatternSelect('dayKind', 'Monday');
  await expect.poll(() => starts(handle)).toEqual(['2027-01-13', '2027-01-11']);
});

test('weekly toggles never ratchet', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'] })`),
  });

  await recurrence.toggleWeekday('mo');
  await recurrence.toggleWeekday('we');
  await recurrence.toggleWeekday('we');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['mo', 'we'] },
    { start: '2026-12-21', freq: 'weekly', byDay: ['mo'] },
    { start: '2026-12-16', freq: 'weekly', byDay: ['mo', 'we'] },
  ]);
});

test('start edit after a snap keeps the chosen weekday', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'] })`),
  });

  await recurrence.toggleWeekday('mo');
  await recurrence.toggleWeekday('we');
  await expect.poll(() => starts(handle)).toEqual(['2026-12-16', '2026-12-21']);
  await recurrence.start.click();
  await recurrence.start.selectDay(24);
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['mo', 'we'] },
    { start: '2026-12-21', freq: 'weekly', byDay: ['mo'] },
    { start: '2026-12-28', freq: 'weekly', byDay: ['mo'] },
  ]);
});

test('start edit snaps an edited pattern', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(THIRD_WEDNESDAY) });

  await recurrence.setPatternSelect('nth', 'first');
  await recurrence.setPatternSelect('dayKind', 'Monday');
  await expect.poll(async () => (await starts(handle)).at(-1)).toBe('2027-01-04');
  await recurrence.start.click();
  await recurrence.start.selectDay(20);
  await expectOutput(handle, 'value', [
    { start: '2027-01-06', freq: 'monthly', pattern: { nth: 1, day: 'we' } },
    { start: '2027-01-04', ...FIRST_MONDAY },
    { start: '2027-02-01', ...FIRST_MONDAY },
  ]);
});

test('a value after a reset is not taken for a host start change', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(THIRD_WEDNESDAY) });

  await recurrence.setPatternSelect('nth', 'first');
  await recurrence.setPatternSelect('dayKind', 'Monday');
  await expect.poll(() => starts(handle)).toEqual(['2027-01-06', '2027-01-04']);
  await handle.setInputs({ value: null });
  await expect(recurrence.frequency.locator).toHaveCount(1);
  await recurrence.expectPreview([]);
  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2027-01-20'), freq: 'monthly', pattern: { nth: 1, day: 'mo' } })`
    ),
  });
  await recurrence.expectPreview(['Wed, Jan 20, 2027', 'Mon, Feb 1, 2027', 'Mon, Mar 1, 2027']);
  expect(await starts(handle)).toEqual(['2027-01-06', '2027-01-04']);
});

test('host start change snaps', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: ${START}, freq: 'monthly', pattern: { nth: 3, day: 'we' }, end: { count: 5 } })`
    ),
  });
  const end = { count: 5 };

  await recurrence.setPatternSelect('nth', 'first');
  await recurrence.setPatternSelect('dayKind', 'Monday');
  await expect.poll(async () => (await starts(handle)).at(-1)).toBe('2027-01-04');
  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2027-01-20'), freq: 'monthly', pattern: { nth: 1, day: 'mo' }, end: { count: 5 } })`
    ),
  });
  await expectOutput(handle, 'value', [
    { start: '2027-01-06', freq: 'monthly', pattern: { nth: 1, day: 'we' }, end },
    { start: '2027-01-04', ...FIRST_MONDAY, end },
    { start: '2027-02-01', ...FIRST_MONDAY, end },
  ]);

  await handle.setInputs({
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { nth: 1, day: 'mo' } })`),
  });
  await recurrence.end('never').expectChecked();
  expect(await starts(handle)).toEqual(['2027-01-06', '2027-01-04', '2027-02-01']);
});

test('host start change after an outside value', async ({ page }) => {
  const { handle } = await load(page, { value: evalValue(WEEKLY) });

  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2026-12-17'), freq: 'weekly', byDay: ['we'] })`
    ),
  });
  await expectOutput(handle, 'value', [{ start: '2026-12-17', freq: 'weekly', byDay: ['th'] }]);

  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2026-12-17'), freq: 'weekly', byDay: ['mo', 'th'] })`
    ),
  });
  await expect.poll(() => starts(handle)).toEqual(['2026-12-17']);
  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2026-12-18'), freq: 'weekly', byDay: ['mo', 'th'] })`
    ),
  });
  await expectOutput(handle, 'value', [
    { start: '2026-12-17', freq: 'weekly', byDay: ['th'] },
    { start: '2026-12-21', freq: 'weekly', byDay: ['mo', 'th'] },
  ]);
});

test('host start change reseeds an unedited pattern', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(`({ start: ${START} })`) });

  await recurrence.setFrequency('week');
  await expectOutput(handle, 'value', [{ start: '2026-12-16', freq: 'weekly', byDay: ['we'] }]);
  await handle.setInputs({
    value: evalValue(
      `({ start: Temporal.PlainDate.from('2026-12-17'), freq: 'weekly', byDay: ['we'] })`
    ),
  });
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['we'] },
    { start: '2026-12-17', freq: 'weekly', byDay: ['th'] },
  ]);
});

test('host start change leaves the rule alone without followStart', async ({ page }) => {
  const rule = (start: string, until = '2027-02-01') =>
    evalValue(
      `({ start: Temporal.PlainDate.from('${start}'), freq: 'monthly', pattern: { byMonthDay: 1 }, end: { until: Temporal.PlainDate.from('${until}') } })`
    );
  const { handle, recurrence } = await load(page, {
    value: rule('2027-01-01'),
    hideStart: true,
    followStart: false,
  });
  const until = new JigMaskInputHarness(recurrence.until.locator.locator('jig-mask-input'));

  await recurrence.expectPreview(['Fri, Jan 1, 2027', 'Mon, Feb 1, 2027']);
  await handle.setInputs({ value: rule('2027-04-04') });
  await recurrence.expectPreview(['Sun, Apr 4, 2027']);
  await until.expectText('02/01/2027');
  await handle.setInputs({ value: rule('2027-01-04') });
  await recurrence.expectPreview(['Mon, Jan 4, 2027', 'Mon, Feb 1, 2027']);
  await until.expectText('02/01/2027');
  expect(await handle.getOutputLog()).toEqual({});

  await recurrence.end('never').click();
  await expectOutput(handle, 'value', [
    { start: '2027-01-04', freq: 'monthly', pattern: { byMonthDay: 1 } },
  ]);

  await handle.setInputs({ value: rule('2027-01-01'), followStart: true });
  await until.expectText('02/01/2027');
  await handle.setInputs({ value: rule('2027-04-04') });
  await until.expectText('05/04/2027');
});

test('never-matching yearly keeps the start', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: ${START}, freq: 'yearly', interval: 3, month: 2, pattern: { byMonthDay: 29 } })`
    ),
  });

  await recurrence.setInterval(4);
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'yearly', interval: 4, month: 2, pattern: { byMonthDay: 29 } },
  ]);
  await recurrence.expectPreview(['Wed, Dec 16']);
});

test('invalid value renders without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', msg => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', err => errors.push(err.message));
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'yearly', month: 0 })`),
  });

  await recurrence.frequency.expectSelectedItemText('year');
  await recurrence.monthDay.expectVisible();
  await handle.setInputs({
    value: evalValue(`({ start: ${START}, freq: 'monthly', pattern: { byMonthDay: 0 } })`),
  });
  await recurrence.frequency.expectSelectedItemText('month');
  await recurrence.expectPreview([]);
  expect(errors).toEqual([]);
});

test('feature restrictions', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'] })`),
    frequencies: ['weekly'],
    endModes: ['never'],
    patternModes: ['nth'],
    previewCount: 3,
  });

  await recurrence.frequency.open();
  await recurrence.frequency.listBox.scroller.expectItemsTexts(['Does not repeat', 'week']);
  await recurrence.frequency.close();
  await expect(recurrence.endGroup).toHaveCount(0);
  await expect(recurrence.previewItems).toHaveCount(3);

  await handle.setInputs({ frequencies: ['weekly', 'monthly'], previewCount: 0 });
  await recurrence.setFrequency('month');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'monthly', pattern: { nth: 3, day: 'we' } },
  ]);
  await expect(recurrence.patternGroup).toHaveCount(0);
  await expect(recurrence.preview).toHaveCount(0);
});

test('single end mode is seeded', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: null, endModes: ['count'] });

  await recurrence.setFrequency('week');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['we'], end: { count: 10 } },
  ]);
  await expect(recurrence.endGroup).toHaveCount(0);
  await recurrence.count.expectValue('10');
});

test('inactive end fields are disabled with their defaults', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) });

  await recurrence.end('never').expectChecked();
  await recurrence.until.expectDisabled();
  await new JigMaskInputHarness(recurrence.until.locator.locator('jig-mask-input')).expectText(
    '01/16/2027'
  );
  await recurrence.count.expectDisabled();
  await recurrence.count.expectValue('10');
  expect(await handle.getOutputLog()).toEqual({});
});

test('picking After emits count 10', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) });

  await recurrence.end('count').click();
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['we'], end: { count: 10 } },
  ]);
  await recurrence.count.expectDisabled(false);
  await recurrence.until.expectDisabled();
});

test('range section hides when empty', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START} })`),
    hideStart: true,
    endModes: ['never', 'until', 'count'],
  });
  const sections = recurrence.locator.locator(recurrence.classes.section);

  await expect(sections).toHaveCount(1);
  await expect(page.getByText('Range', { exact: true })).toHaveCount(0);
  await handle.setInputs({ hideStart: false });
  await expect(sections).toHaveCount(2);

  await handle.setInputs({
    hideStart: true,
    endModes: ['never'],
    value: evalValue(`({ start: ${START}, freq: 'daily' })`),
  });
  await recurrence.frequency.expectSelectedItemText('day');
  await expect(sections).toHaveCount(1);
});

test('sections are named groups', async ({ page }) => {
  await load(page, { value: evalValue(WEEKLY) });

  await expect(page.getByRole('group', { name: 'Repeat', exact: true })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Range', exact: true })).toBeVisible();
  await expect(page.locator('jig-button-group')).toHaveAccessibleName('Repeat on');
});

test('single end mode field is named by the Ends word', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'daily', end: { count: 5 } })`),
    endModes: ['count'],
  });

  await expect(recurrence.count.locator).toHaveAccessibleName('Ends times');
});

test('interval and count are whole numbers', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'daily', end: { count: 5 } })`),
  });
  const start = '2026-12-16';

  await recurrence.setInterval(2.5);
  await expectOutput(handle, 'value', [{ start, freq: 'daily', interval: 3, end: { count: 5 } }]);
  await recurrence.interval.expectValue('3');

  await recurrence.interval.clear();
  await recurrence.interval.press('Enter');
  await recurrence.interval.expectValue('3');

  await recurrence.count.fill('0.4');
  await recurrence.count.press('Enter');
  await expectOutput(handle, 'value', [
    { start, freq: 'daily', interval: 3, end: { count: 5 } },
    { start, freq: 'daily', interval: 3, end: { count: 1 } },
  ]);
  await recurrence.count.expectValue('1');
});

test('hideStart', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'daily' })`),
    hideStart: true,
  });

  await expect(recurrence.frequency.locator).toHaveCount(1);
  await expect(recurrence.start.locator).toHaveCount(0);
});

test('a11y', async ({ page }, testInfo) => {
  await useRtl(page);
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'monthly', end: { count: 5 } })`),
  });

  await expect(recurrence.count.locator).toHaveAccessibleName('Ends After times');
  await expect(recurrence.pattern('day').locator).toHaveAccessibleName('on day 16');
  await expect(recurrence.pattern('nth').locator).toHaveAccessibleName('on the third Wednesday');
  await expect(recurrence.monthDay.combobox).toHaveAccessibleName('Day of month');
  await expect(recurrence.nth.combobox).toHaveAccessibleName('Ordinal');
  await expect(recurrence.dayKind.combobox).toHaveAccessibleName('Day type');
  await expectNoA11yViolations(page);
  await expectScreenshot(page, testInfo, 'rtl');

  await handle.setInputs({
    value: evalValue(`({ start: ${START}, freq: 'yearly', pattern: { nth: 3, day: 'we' } })`),
  });
  await expect(recurrence.pattern('day').locator).toHaveAccessibleName('on December 16');
  await expect(recurrence.pattern('nth').locator).toHaveAccessibleName(
    'on the third Wednesday of December'
  );
  await expect(recurrence.month.combobox).toHaveAccessibleName('Month');
  await expectNoA11yViolations(page);

  await handle.setInputs({
    value: evalValue(
      `({ start: ${START}, freq: 'weekly', byDay: ['mo', 'we'], end: { until: Temporal.PlainDate.from('2027-01-31') } })`
    ),
  });
  await recurrence.weekday('mo').expectVisible();
  await recurrence.until.expectVisible();
  await expect(recurrence.weekday('mo').locator.getByRole('switch')).toHaveAccessibleName('Monday');
  await recurrence.count.expectDisabled();
  await expect(recurrence.until.locator.getByRole('textbox')).toHaveAccessibleName('Ends On');
  await expectNoA11yViolations(page);
});

const WEEKLY = `({ start: ${START}, freq: 'weekly', byDay: ['we'] })`;

test('inline in an input field keeps clicks on the panel controls', async ({ page }) => {
  const { recurrence } = await load(page, { value: evalValue(WEEKLY) }, { label: 'Repeat' });

  await recurrence.interval.locator.click();
  await expect(recurrence.interval.locator).toBeFocused();
  await recurrence.frequency.expectOpened(false);
});

test('field and popover', async ({ page }, testInfo) => {
  const { recurrence } = await load(
    page,
    { value: evalValue(WEEKLY) },
    { field: true, label: 'Repeat' }
  );

  await recurrence.expectSummary('Every week on Wed');
  await recurrence.expectOpened(false);
  await recurrence.open();
  await recurrence.toggleWeekday('mo');
  await recurrence.expectSummary('Every week on Mon, Wed');
  await expectScreenshot(page, testInfo);

  await page.keyboard.press('Escape');
  await recurrence.expectOpened(false);
  await expect(recurrence.field).toBeFocused();
});

test('field keyboard', async ({ page }) => {
  const { recurrence } = await load(
    page,
    { value: evalValue(WEEKLY), label: 'Series' },
    { field: true }
  );

  await expect(recurrence.field).toHaveAccessibleName('Series Every week on Wed');

  await recurrence.field.focus();
  await page.keyboard.press('Enter');
  await recurrence.expectOpened();
  await page.keyboard.press('Enter');
  await recurrence.expectOpened(false);
  await page.keyboard.press(' ');
  await recurrence.expectOpened();
  await page.keyboard.press('Tab');
  await expect(recurrence.field).not.toBeFocused();
  await page.keyboard.press('Escape');
  await recurrence.expectOpened(false);
  await expect(recurrence.field).toBeFocused();
});

test('field summary', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: null }, { field: true });

  await expect(recurrence.summary).toHaveText('');
  await handle.setInputs({ value: evalValue(`({ start: ${START} })`) });
  await recurrence.expectSummary('Does not repeat');
  await handle.setInputs({
    value: evalValue(`({ start: ${START}, freq: 'daily', interval: 2, end: { count: 5 } })`),
  });
  await recurrence.expectSummary('Every 2 days, 5 times');
});

test('show and hide throw when inline', async ({ page }) => {
  await load(page, { value: null });

  const errors = await page.evaluate(() => {
    const control = (window as any).ng.getComponent(document.querySelector('jig-recurrence-input'));
    return ['show', 'hide'].map(method => {
      try {
        control[method]();
        return null;
      } catch (err) {
        return (err as Error).message;
      }
    });
  });
  expect(errors).toEqual([
    '[recurrenceInput] cannot open inline recurrence input',
    '[recurrenceInput] cannot close inline recurrence input',
  ]);
});

test('touched once focus leaves field and popover', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) }, { field: true });
  const touched = async () => (await handle.getOutputLog())['touched'];

  await recurrence.open();
  await recurrence.toggleWeekday('mo');
  await page.keyboard.press('Escape');
  await recurrence.expectOpened(false);
  await expect(recurrence.field).toBeFocused();
  expect(await touched()).toBeUndefined();

  await recurrence.field.blur();
  await expect.poll(touched).toEqual([true]);
});

test('inline marks touched on blur', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) });

  await recurrence.interval.focus();
  expect((await handle.getOutputLog())['touched']).toBeUndefined();
  await recurrence.interval.blur();
  await expect.poll(async () => (await handle.getOutputLog())['touched']).toEqual([true]);
});

test('disabling closes the popover', async ({ page }) => {
  const { handle, recurrence } = await load(
    page,
    { value: evalValue(WEEKLY), disabled: false },
    { field: true }
  );

  await recurrence.open();
  await handle.setInputs({ disabled: true });
  await recurrence.expectOpened(false);
});

test('invalid state is on the field', async ({ page }) => {
  const { recurrence } = await load(
    page,
    { value: evalValue(WEEKLY), invalid: true, invalidOn: 'immediate' },
    { field: true }
  );

  await expect(recurrence.field).toHaveAttribute('aria-invalid', 'true');
  await expect(recurrence.field).toHaveClass(new RegExp(recurrence.classes.invalid.slice(1)));
});

test('disabled or readonly field does not open', async ({ page }) => {
  const { handle, recurrence } = await load(
    page,
    { value: evalValue(WEEKLY), disabled: true, readonly: false },
    { field: true }
  );

  await expect(recurrence.field).toHaveAttribute('aria-disabled', 'true');
  await recurrence.field.click({ force: true });
  await recurrence.field.focus();
  await page.keyboard.press('Enter');
  await expect(recurrence.panel).toHaveCount(0);

  await handle.setInputs({ disabled: false, readonly: true });
  await recurrence.field.click();
  await page.keyboard.press('Enter');
  await page.keyboard.press(' ');
  await expect(recurrence.panel).toHaveCount(0);
  await expect(recurrence.field).toHaveAttribute('aria-expanded', 'false');
});

test('field in a labelled input field', async ({ page }) => {
  const { recurrence } = await load(
    page,
    { value: evalValue(WEEKLY) },
    { field: true, label: 'Repeat' }
  );

  await expect(recurrence.field).toHaveAccessibleName('Repeat Every week on Wed');
  await expect(recurrence.field).toHaveAttribute('aria-haspopup', 'dialog');
  await page.locator('jig-input-field').getByText('Repeat').click();
  await expect(recurrence.field).toBeFocused();

  const fieldRoot = page.locator('jig-input-field .jig-input-field-root');
  const { height } = (await fieldRoot.boundingBox())!;
  await fieldRoot.click({ position: { x: 4, y: height / 2 } });
  await recurrence.expectOpened();
  const controls = await recurrence.field.getAttribute('aria-controls');
  await expect(page.locator(`[id="${controls}"]`).getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Repeat');
  await expectNoA11yViolations(page);
});

test('the popover closes when the focus leaves it, not for its own popups', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) }, { field: true });
  const touched = async () => (await handle.getOutputLog())['touched'];
  await recurrence.open();

  await recurrence.interval.focus();
  await recurrence.start.trigger.click();
  await expect(recurrence.start.nextButton).toBeVisible();
  await recurrence.start.nextButton.focus();
  await expect(recurrence.start.nextButton).toBeFocused();
  await recurrence.expectOpened();

  await page.evaluate(() => {
    const next = document.createElement('input');
    document.body.append(next);
    next.focus();
  });
  await recurrence.expectOpened(false);
  await expect.poll(touched).toEqual([true]);
});

test('the popover scrolls in a low window', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 });
  const { recurrence } = await load(
    page,
    { value: evalValue(`({ start: ${START}, freq: 'monthly', byMonthDay: 16 })`) },
    { field: true }
  );
  await recurrence.locator.evaluate(el => (el.style.marginTop = '150px'));
  await recurrence.open();

  const popover = recurrence.locator.locator('[popover]');
  await expect
    .poll(async () => {
      const box = (await popover.boundingBox())!;
      return box.y >= 0 && box.y + box.height <= 400;
    })
    .toBe(true);
  await recurrence.preview.scrollIntoViewIfNeeded();
  await expect(recurrence.preview).toBeInViewport({ ratio: 0.95 });
});

test('the unit agrees with the interval', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: evalValue(WEEKLY) });
  const word = page.locator('[id$="_every"]');

  await recurrence.frequency.expectSelectedItemText('week');
  await recurrence.setInterval(2);
  await recurrence.frequency.expectSelectedItemText('weeks');
  await recurrence.setInterval(1);

  await page.evaluate(() => {
    const control = (window as any).ng.getComponent(document.querySelector('jig-recurrence-input'));
    control._i18n.setLanguage('de');
  });
  await expect(word).toHaveText('Jede');
  await recurrence.frequency.expectSelectedItemText('Woche');
  await recurrence.setFrequency('Tag');
  await expect(word).toHaveText('Jeden');
  await recurrence.setInterval(3);
  await expect(word).toHaveText('Alle');
  await recurrence.frequency.expectSelectedItemText('Tage');
  await handle.setInputs({ value: evalValue(`({ start: ${START}, freq: 'yearly' })`) });
  await expect(word).toHaveText('Jedes');
});

test('the preview shows the year once a date is not in the current year', async ({ page }) => {
  const { recurrence } = await load(page, {
    value: evalValue(`({ start: Temporal.PlainDate.from('2028-02-29'), freq: 'yearly' })`),
  });

  await recurrence.expectPreview(['Tue, Feb 29, 2028', 'Sun, Feb 29, 2032', 'Fri, Feb 29, 2036']);
});

test('format and locale', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: Temporal.ZonedDateTime.from('2026-12-17T15:00[Europe/Berlin]'), freq: 'daily', end: { until: Temporal.ZonedDateTime.from('2026-12-19T15:00[Europe/Berlin]') } })`
    ),
    format: 'dd.MM.yyyy HH:mm',
    locale: 'en-GB-u-hc-h12',
  });
  const text = (calendar: typeof recurrence.start) =>
    new JigMaskInputHarness(calendar.locator.locator('jig-mask-input'));

  await text(recurrence.start).expectText('17.12.2026 15:00');
  await text(recurrence.until).expectText('19.12.2026 15:00');
  await recurrence.expectPreview([
    /17 Dec.* 3:00\spm$/,
    /18 Dec.* 3:00\spm$/,
    /19 Dec.* 3:00\spm$/,
  ]);

  await handle.setInputs({ format: undefined, locale: undefined });
  await text(recurrence.start).expectText('12/17/2026 15:00');
  await recurrence.expectPreview([/Dec 17, 3:00\sPM$/, /Dec 18, 3:00\sPM$/, /Dec 19, 3:00\sPM$/]);
});

test('the locale names the dates of the summary', async ({ page }) => {
  const { recurrence } = await load(
    page,
    {
      value: evalValue(
        `({ start: ${START}, freq: 'yearly', end: { until: Temporal.PlainDate.from('2028-12-16') } })`
      ),
      locale: 'en-GB',
    },
    { field: true }
  );

  await recurrence.expectSummary('Every year on 16 December, until 16 Dec 2028');
});
