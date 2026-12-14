import test, { expect, type Page } from '@playwright/test';
import { JigRecurrenceInputHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { useRtl } from '../helper/direction';
import { evalValue, expectOutput, loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';

const START = "Temporal.PlainDate.from('2026-12-16')";

/** Loads an inline recurrence input binding each of `inputs`; outputs are logged as JSON. */
async function load(page: Page, inputs: Record<string, unknown>) {
  await page.clock.setFixedTime(new Date('2026-12-16T12:00:00'));
  const bindings = Object.keys(inputs)
    .map(key => `[${key}]="inputs().${key}"`)
    .join(' ');
  const handle = await loadComponent(
    page,
    {
      // Rendered only once the inputs have landed, so no binding ever reads a missing input.
      template: `@if (inputs().json) { <jig-recurrence-input [inline]="true" ${bindings} (valueChange)="output('value', inputs().json($event))" /> }`,
      imports: ['recurrenceInput'],
    },
    { inputs: { ...inputs, json: evalValue('v => JSON.parse(JSON.stringify(v))') } }
  );
  return {
    handle,
    recurrence: new JigRecurrenceInputHarness(page.locator('jig-recurrence-input')),
  };
}

test('IO', async ({ page }, testInfo) => {
  const { handle, recurrence } = await load(page, { value: null });
  const start = '2026-12-16';
  const outputs: unknown[] = [];

  await recurrence.setFrequency('weeks');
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
    start: '2026-12-16',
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

  await recurrence.setFrequency('weeks');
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

  await recurrence.setFrequency('weeks');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16' },
    { start: '2026-12-17', freq: 'weekly', byDay: ['th'] },
  ]);
});

test('restricted value shown as stored', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(
      `({ start: Temporal.ZonedDateTime.from('2026-12-16T10:00[Europe/Berlin]'), freq: 'hourly' })`
    ),
  });

  await recurrence.frequency.expectSelectedItemText('hours');
  await recurrence.expectPreview([
    /^Wed, Dec 16, 10:00\sAM$/,
    /^Wed, Dec 16, 11:00\sAM$/,
    /^Wed, Dec 16, 12:00\sPM$/,
  ]);
  await recurrence.frequency.open();
  await recurrence.frequency.close();
  await recurrence.interval.focus();
  await recurrence.interval.blur();
  expect(await handle.getOutputLog()).toEqual({});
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
    value: evalValue(`({ start: ${START}, freq: 'monthly', monthly: { byMonthDay: 20 } })`),
  });

  await recurrence.monthly('day').expectText('on day 20');
  await recurrence.monthly('day').expectChecked();
  await recurrence.monthly('weekday').expectText('on the third Wednesday');
  expect(await handle.getOutputLog()).toEqual({});
});

test('start change keeps edited pattern', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['mo', 'we'] })`),
  });

  await recurrence.start.click();
  await recurrence.start.selectDay(17);
  await expectOutput(handle, 'value', [
    { start: '2026-12-17', freq: 'weekly', byDay: ['mo', 'we'] },
  ]);
});

test('feature restrictions', async ({ page }) => {
  const { handle, recurrence } = await load(page, {
    value: evalValue(`({ start: ${START}, freq: 'weekly', byDay: ['we'] })`),
    frequencies: ['weekly'],
    endModes: ['never'],
    monthlyModes: ['weekday'],
    previewCount: 3,
  });

  await recurrence.frequency.open();
  await recurrence.frequency.listBox.scroller.expectItemsTexts(['Does not repeat', 'weeks']);
  await recurrence.frequency.close();
  await expect(recurrence.endGroup).toHaveCount(0);
  await expect(recurrence.previewItems).toHaveCount(3);

  await handle.setInputs({ frequencies: ['weekly', 'monthly'], previewCount: 0 });
  await recurrence.setFrequency('months');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'monthly', monthly: { weekday: 'we', nth: 3 } },
  ]);
  await expect(recurrence.monthlyGroup).toHaveCount(0);
  await expect(recurrence.preview).toHaveCount(0);
});

test('single end mode is seeded', async ({ page }) => {
  const { handle, recurrence } = await load(page, { value: null, endModes: ['count'] });

  await recurrence.setFrequency('weeks');
  await expectOutput(handle, 'value', [
    { start: '2026-12-16', freq: 'weekly', byDay: ['we'], end: { count: 10 } },
  ]);
  await expect(recurrence.endGroup).toHaveCount(0);
  await recurrence.count.expectValue('10');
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
  await expectNoA11yViolations(page);
  await expectScreenshot(page, testInfo, 'rtl');

  await handle.setInputs({
    value: evalValue(
      `({ start: ${START}, freq: 'weekly', byDay: ['mo', 'we'], end: { until: Temporal.PlainDate.from('2027-01-31') } })`
    ),
  });
  await recurrence.weekday('mo').expectVisible();
  await recurrence.until.expectVisible();
  await expect(recurrence.weekday('mo').locator.getByRole('switch')).toHaveAccessibleName('Monday');
  await expect(recurrence.count.locator).toHaveCount(0);
  await expect(recurrence.until.locator.getByRole('textbox')).toHaveAccessibleName('Ends On');
  await expectNoA11yViolations(page);
});
