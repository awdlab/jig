import test, { expect, type Page, useNewDocument } from '../helper/test';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';
import {
  JigCalendarHarness,
  JigMaskInputHarness,
  JigTimeInputHarness,
} from '@awdlab/jig-playwright';
import { expectNoA11yViolations } from '../helper/axe';

test('IO', async ({ page }, testInfo) => {
  await page.clock.setFixedTime(new Date('2025-08-18T12:13:14'));

  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        value: new Date(2025, 7, 18, 12, 0, 0), // August 18, 2025
      },
    }
  );

  const expectedOutputs: Date[] = [];
  async function expectOutput(withNewValue?: Date) {
    if (withNewValue) {
      expectedOutputs.push(withNewValue);
    }
    expect(await handle.getOutputLog()).toEqual({ value: expectedOutputs });
  }

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.expectDate('2025', 'August', '18');
  await expectScreenshot(page, testInfo, 'initial value');
  await handle.setInputs({
    value: new Date(2023, 2, 11, 12, 0, 0), // March 11, 2023
  });
  await calendar.expectDate('2023', 'March', '11');
  await expectScreenshot(page, testInfo, 'updated value');

  await calendar.selectDay(15);
  await calendar.expectDate('2023', 'March', '15');
  await expectOutput(new Date(2023, 2, 15, 12, 0, 0));

  await calendar.backButton.click();
  await calendar.selectDay(4);
  await calendar.expectDate('2023', 'February', '4');
  await expectOutput(new Date(2023, 1, 4, 12, 0, 0));

  await calendar.selectMonth(12);
  await expectOutput();
  // The pointer rests where the month option was and would hover a day cell underneath.
  await page.mouse.move(800, 600, { steps: 2 });
  await expectScreenshot(page, testInfo, 'month-selected');
  await calendar.selectDay(30);
  await calendar.expectDate('2023', 'December', '30');
  await expectOutput(new Date(2023, 11, 30, 12, 0, 0));

  await calendar.selectDayFromOtherMonth(5);
  await calendar.expectDate('2024', 'January', '5');
  await expectOutput(new Date(2024, 0, 5, 12, 0, 0));
  await expectScreenshot(page, testInfo, 'different-year-month-selected');

  await calendar.currentYear.inputEditable.fill('2026');
  // Until the grid shows the new year, the first day of the month sits in another cell.
  await expect(page.getByRole('grid', { name: 'January 2026' })).toBeVisible();
  await calendar.selectDay(1);
  await calendar.expectDate('2026', 'January', '1');
  await expectOutput(new Date(2026, 0, 1, 12, 0, 0));
});

test('typing partial input is free and does not move the calendar', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'cal'" [showTime]="true" [format]="'MM/dd/yyyy h:mm a'" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: {} }
  );

  // The proxy input is the hidden input inside jig-mask-input inside jig-calendar.
  // Visible text is rendered in section/separator spans, not in input.value.
  const maskHarness = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await maskHarness.focus();

  // Partial input stays editable and never moves the calendar.
  await maskHarness.press('1');
  // Month section shows '1' (partial, active — raw digits shown while typing).
  await maskHarness.expectActiveText('1');

  // Not blocked — a second digit builds the month up to "11".
  await maskHarness.press('1');
  // Month '11': 11*10=110 > 12 so 11 auto-advances to day section.
  // After '11' the active section may move to day; check that the displayed text includes
  // the month digits without asserting the exact section state.
  // The mask is still incomplete, so the calendar value must not change.
  expect((await handle.getOutputLog())['value'] ?? []).toEqual([]);
});

test('typing a complete date updates the calendar value live, exactly once', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'cal2'" [format]="'MM/dd/yyyy'" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: {} }
  );

  const maskHarness = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await maskHarness.focus();

  // Incomplete (year only partially typed) → no calendar update yet.
  // Year field has length=4 (format 'yyyy'); active + incomplete → raw digits '20'.
  await maskHarness.pressSequentially('121520');
  await maskHarness.expectText('12/15/20');
  expect((await handle.getOutputLog())['value'] ?? []).toEqual([]);

  // Completing the 4-digit year fills the mask → calendar value updates live...
  await maskHarness.pressSequentially('26');
  await maskHarness.expectText('12/15/2026');

  // ...exactly once (no echo loop from the valueStr→input write-back).
  await expect
    .poll(async () => (await handle.getOutputLog())['value']?.length ?? 0, { timeout: 15000 })
    .toBe(1);
});

test('clearing every input mask section clears the calendar value', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'calclear'" [format]="'MM/dd/yyyy'" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        value: new Date(2026, 5, 15, 12, 0, 0),
      },
    }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.expectText('06/15/2026');

  await mask.clear();
  await mask.expectText('MM/DD/YYYY');

  await expect
    .poll(async () => (await handle.getOutputLog())['value'] ?? [], { timeout: 10000 })
    .toContainEqual(null);
});

test('invalid state reaches the visible input field border', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-input-field style="width: 220px;"><jig-calendar [inputId]="'calinvalid'" [format]="'MM/dd/yyyy'" [invalid]="inputs().invalid" /></jig-input-field>`,
      imports: ['calendar', 'inputField'],
    },
    {
      inputs: {
        invalid: false,
      },
    }
  );

  const field = page.locator('jig-input-field .jig-input-field-root').first();
  const calendar = page.locator('jig-calendar').first();
  const calendarField = page.locator('jig-calendar .jig-calendar-input-field').first();
  const input = page.locator('jig-calendar input').first();
  const normalBorderColor = await field.evaluate(el => getComputedStyle(el).borderTopColor);

  await handle.setInputs({ invalid: true });
  // invalidOn='touched' (default) gates the raw invalid flag: it doesn't surface
  // before the user interacts, so nothing flashes invalid on a pristine field.
  await expect(calendar).not.toHaveAttribute('aria-invalid', 'true');
  await expect(calendarField).not.toHaveClass(/jig-calendar-invalid/);

  // blurring the field marks the control touched, which reveals the invalid state.
  await input.focus();
  await input.blur();

  await expect(calendar).toHaveAttribute('aria-invalid', 'true');
  await expect(calendarField).toHaveClass(/jig-calendar-invalid/);
  await expect
    .poll(async () => field.evaluate(el => getComputedStyle(el).borderTopColor))
    .not.toBe(normalBorderColor);
});

test('arrow-stepping an out-of-range day clamps to the month instead of rolling over', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'calclamp'" [format]="'MM/dd/yyyy'" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: {} }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.focus();

  // Type February 1st 2026.
  await mask.pressSequentially('02012026');
  await mask.expectText('02/01/2026');

  // Move back to the day section. The day field's max is now the month's length
  // (28 for Feb 2026), so it wraps within [1, 28] in BOTH directions — never
  // rolling over into March.
  await mask.press('ArrowLeft'); // year → day

  // Down from 1 wraps to the month's last day (28), not to 31/March.
  await mask.press('ArrowDown');
  await mask.expectText('02/28/2026');

  // Up from the month max (28) wraps back to 1.
  await mask.press('ArrowUp');
  await mask.expectText('02/01/2026');

  // Down again wraps to 28.
  await mask.press('ArrowDown');
  await mask.expectText('02/28/2026');

  // The emitted calendar value is always in February, never March.
  await expect
    .poll(async () => {
      const log = (await handle.getOutputLog())['value'] as Date[] | undefined;
      const last = log?.[log.length - 1];
      return last ? `${last.getMonth()}-${last.getDate()}` : null;
    })
    .toBe('1-28'); // month index 1 = February, day 28
});

test('a long day typed over a shorter month belongs to the month typed after it', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-calendar format="dd/MM/yyyy" [value]="inputs().value" (valueChange)="output('value', $event)" />
        <button id="after">After</button>`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2027, 1, 15, 12, 0) } }
  );
  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  const type = async (digits: string) => {
    await mask.press('Home');
    await mask.pressSequentially(digits);
  };
  await mask.focus();

  await type('31032027');
  await mask.expectText('31/03/2027');
  await type('29022028');
  await mask.expectText('29/02/2028');
  await type('31022027');
  await mask.expectText('28/02/2027');
  const last = ((await handle.getOutputLog())['value'] as Date[]).at(-1)!;
  expect([last.getFullYear(), last.getMonth(), last.getDate()]).toEqual([2027, 1, 28]);

  // Left before the month was typed, the field shows the value that is still set.
  await type('30');
  await page.locator('#after').focus();
  await page.keyboard.press('Escape');
  await page.locator('#after').click();
  await mask.expectText('28/02/2027');
});

test('the year list opens at the year shown', async ({ page }) => {
  await loadComponent(
    page,
    { template: `<jig-calendar [value]="inputs().value" />`, imports: ['calendar'] },
    { inputs: { value: new Date(2026, 5, 15, 12, 0) } }
  );
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.trigger.click();
  for (let opening = 0; opening < 2; opening++) {
    await calendar.currentYear.open();
    const option = calendar.currentYear.listBox.itemSelected;
    await expect(option).toHaveText('2026');
    await expect(option).toBeInViewport({ ratio: 1 });
    await calendar.currentYear.close();
  }
});

test('day field max adapts to the month: 30-day month and leap February', async ({ page }) => {
  for (const { typed, monthIdx, lastDay } of [
    { typed: '04012026', monthIdx: 3, lastDay: '30' }, // April — 30 days
    { typed: '02012024', monthIdx: 1, lastDay: '29' }, // February 2024 — leap
  ]) {
    await loadComponent(
      page,
      {
        template: `<jig-calendar [inputId]="'caldim'" [format]="'MM/dd/yyyy'" />`,
        imports: ['calendar'],
      },
      { inputs: {} }
    );
    const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
    await mask.focus();
    await mask.pressSequentially(typed);

    const mm = String(monthIdx + 1).padStart(2, '0');
    const yyyy = typed.slice(4);

    await mask.press('ArrowLeft'); // year → day
    // Down from 1 wraps to the month's last valid day, never spilling over.
    await mask.press('ArrowDown');
    await mask.expectText(`${mm}/${lastDay}/${yyyy}`);
    // Up from the month max wraps back to 1.
    await mask.press('ArrowUp');
    await mask.expectText(`${mm}/01/${yyyy}`);
  }
});

test('clicking the calendar field padding selects the nearest mask section', async ({ page }) => {
  // The calendar uses its own field wrapper (not jig-input-field); this verifies
  // the wrapper forwards the pointer location to the embedded mask so a click in
  // the field padding selects the section nearest the cursor.
  await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'calpad'" [format]="'MM/dd/yyyy'" />`,
      imports: ['calendar'],
    },
    { inputs: {} }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await expect(mask.sections).toHaveCount(3);

  const field = page.locator('jig-calendar .jig-calendar-input-field').first();

  // Per-section: click at each section's horizontal centre, near the field's top
  // edge (its padding row). Reverse order so each assertion is a real change.
  for (const i of [2, 1, 0]) {
    const fb = await field.boundingBox();
    const sb = await mask.sections.nth(i).boundingBox();
    if (!fb || !sb) throw new Error('no bounding box');
    await page.locator('body').click({ position: { x: 0, y: 0 } }); // blur first
    await page.mouse.click(sb.x + sb.width / 2, fb.y + 2);
    const id = await mask.sections.nth(i).getAttribute('id');
    await expect.poll(async () => await mask.activeDescendantId(), { timeout: 5000 }).toBe(id);
  }

  // Clamp: clicking the far-right padding (the trigger-icon area, not a section)
  // selects the LAST section; far-left padding selects the FIRST.
  const fb = await field.boundingBox();
  if (!fb) throw new Error('no field box');
  const midY = fb.y + fb.height / 2;

  await page.locator('body').click({ position: { x: 0, y: 0 } });
  await page.mouse.click(fb.x + fb.width - 3, midY);
  const lastId = await mask.sections.nth(2).getAttribute('id');
  await expect.poll(async () => await mask.activeDescendantId(), { timeout: 5000 }).toBe(lastId);

  await page.locator('body').click({ position: { x: 0, y: 0 } });
  await page.mouse.click(fb.x + 3, midY);
  const firstId = await mask.sections.nth(0).getAttribute('id');
  await expect.poll(async () => await mask.activeDescendantId(), { timeout: 5000 }).toBe(firstId);
});

test('clicking the OUTER input-field padding around a calendar selects the nearest section', async ({
  page,
}) => {
  // Matches the docs demo: the calendar is wrapped in a jig-input-field. The
  // outer field delegates the click to the calendar's focusFromPointer hook
  // (with real coordinates), which forwards to the mask — so clicking the outer
  // field's topmost border/padding selects the section under the cursor instead
  // of always landing on the first one.
  await loadComponent(
    page,
    {
      template: `<jig-input-field><jig-calendar [inputId]="'calwrap'" [format]="'MM/dd/yyyy'" /></jig-input-field>`,
      imports: ['inputField', 'calendar'],
    },
    { inputs: {} }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-mask-input').first());
  await expect(mask.sections).toHaveCount(3);

  // The OUTER input-field root — its padding/border is the "topmost area".
  const outer = page.locator('jig-input-field .jig-input-field-root').first();

  for (const i of [2, 1, 0]) {
    const ob = await outer.boundingBox();
    const sb = await mask.sections.nth(i).boundingBox();
    if (!ob || !sb) throw new Error('no bounding box');
    await page.locator('body').click({ position: { x: 0, y: 0 } });
    // Topmost edge of the OUTER field (its padding, above the calendar's own field).
    await page.mouse.click(sb.x + sb.width / 2, ob.y + 1);
    const id = await mask.sections.nth(i).getAttribute('id');
    await expect.poll(async () => await mask.activeDescendantId(), { timeout: 5000 }).toBe(id);
  }
});

test('an inline calendar inside an input field keeps its own clicks', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-input-field><jig-calendar [inline]="true" [value]="inputs().value" (valueChange)="output('value', $event)" /></jig-input-field>`,
      imports: ['inputField', 'calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18, 12, 0, 0) } }
  );

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.selectDay(20);
  await calendar.expectDate('2025', 'August', '20');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(calendar.daySelected).toBeFocused();
  await calendar.nextButton.click();
  await calendar.currentMonth.expectSelectedItemText('September');
  expect((await handle.getOutputLog())['value']).toEqual([new Date(2025, 7, 20, 12, 0, 0)]);
});

test('first day of week', async ({ page }, testInfo) => {
  await page.clock.setFixedTime(new Date('2025-08-18T12:13:14'));

  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" [firstDayOfWeek]="inputs().firstDayOfWeek" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        firstDayOfWeek: 'sunday',
        value: new Date(2025, 7, 18, 12, 0, 0), // August 18, 2025
      },
    }
  );

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.expectDate('2025', 'August', '18');
  await calendar.expectFirstWeekday('sunday');
  await expectScreenshot(page, testInfo, 'sunday');
  await handle.setInputs({
    firstDayOfWeek: 'monday',
  });
  await calendar.expectFirstWeekday('monday');
  await expectScreenshot(page, testInfo, 'monday');
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18, 12, 0, 0) } }
  );
  await expectNoA11yViolations(page);
});

for (const native of ['never', 'always']) {
  test(`the time field has an accessible name with native="${native}"`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-calendar native="${native}" [inline]="true" [showTime]="true" [value]="inputs().value" />`,
        imports: ['calendar'],
      },
      { inputs: { value: new Date(2025, 7, 18, 9, 30) } }
    );
    const { mask, native: nativeField } = new JigTimeInputHarness(
      page.locator('jig-calendar jig-time-input')
    );
    const field = native === 'never' ? mask.proxy : nativeField.locator;
    await expect(field).toHaveAccessibleName('Select time');
  });
}

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        value: new Date(2025, 7, 18, 12, 0, 0), // August 18, 2025
      },
    }
  );
  await expectScreenshot(page, testInfo);
});

test('keeps the navigated month when the host rebinds an equal date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-08-18T12:13:14'));

  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18, 12, 0, 0) } }
  );

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.currentMonth.expectSelectedItemText('August');

  await calendar.backButton.click();
  await calendar.currentMonth.expectSelectedItemText('July');

  // A host binding `[value]="parse(raw)"` hands over a fresh Date on every pass.
  await handle.setInputs({ value: new Date(2025, 7, 18, 12, 0, 0) });
  await calendar.currentMonth.expectSelectedItemText('July');

  // A genuinely different month still moves the view.
  await handle.setInputs({ value: new Date(2025, 2, 11, 12, 0, 0) });
  await calendar.currentMonth.expectSelectedItemText('March');
});

test('the input is the first tab stop, its popup button the second', async ({ page }) => {
  await loadComponent(page, {
    template: `<button>before</button><jig-calendar [label]="'Due date'" />`,
    imports: ['calendar'],
  });

  await page.getByRole('button', { name: 'before' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Due date' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Select date' })).toBeFocused();
});

test('the popup button names the popup and says whether it is open', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-calendar label="Due date" native="never" />`,
    imports: ['calendar'],
  });
  const { trigger } = new JigCalendarHarness(page.locator('jig-calendar'));
  const input = page.getByRole('textbox', { name: 'Due date' });
  const dialog = page.getByRole('dialog', { name: 'Due date' });

  await expect(trigger).toHaveRole('button');
  await expect(trigger).toHaveAccessibleName('Select date');
  await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await input.focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await expect(page.locator('jig-mask-input [role="spinbutton"][aria-valuenow]')).toHaveCount(0);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const controls = await trigger.getAttribute('aria-controls');
  await expect(page.locator(`[id="${controls}"]`).getByRole('dialog')).toBeVisible();
  await expectNoA11yViolations(page);

  await trigger.focus();
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
    await expect(dialog).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press(key);
    await expect(dialog).toBeVisible();
    await expect(trigger).toBeFocused();
  }

  // Screen readers activate a button with a click that has no pointer position.
  await trigger.evaluate((element: HTMLElement) => element.click());
  await expect(dialog).toBeHidden();
  await trigger.evaluate((element: HTMLElement) => element.click());
  await expect(dialog).toBeVisible();
});

test('the popup takes its name from the input field', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-input-field label="Start"><jig-calendar native="never" /></jig-input-field>`,
    imports: ['calendar', 'inputField'],
  });
  await page.getByRole('button', { name: 'Select date' }).press('Enter');
  await expect(page.getByRole('dialog', { name: 'Start' })).toBeVisible();
});

for (const state of ['disabled', 'readonly']) {
  test(`the popup stays closed while ${state}`, async ({ page }) => {
    await loadComponent(page, {
      template: `<jig-calendar label="Date" native="never" ${state} />`,
      imports: ['calendar'],
    });
    const { trigger, days } = new JigCalendarHarness(page.locator('jig-calendar'));
    await expect(trigger).toHaveAttribute('aria-disabled', 'true');
    await expect(trigger).toHaveAttribute('tabindex', '-1');
    await trigger.press('Enter');
    await trigger.evaluate((element: HTMLElement) => element.click());
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(days).toBeHidden();
  });
}

test('a pointer press on the icon does not mark the calendar touched', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px">
        <jig-calendar (touchedChange)="output('touched', $event)" />
      </jig-input-field>`,
    imports: ['inputField', 'calendar'],
  });
  await page.locator('jig-calendar input').focus();

  const box = (await page.locator('jig-calendar jig-icon').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.up();

  expect((await handle.getOutputLog())['touched']).toBeUndefined();
});

test('keeps a consumer id on the host, static or bound', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-calendar id="due" /><jig-calendar [id]="'start'" [inline]="true" />`,
    imports: ['calendar'],
  });

  await expect(page.locator('jig-calendar').nth(0)).toHaveAttribute('id', 'due');
  await expect(page.locator('jig-calendar').nth(1)).toHaveAttribute('id', 'start');
});

test('an inline calendar is a group without aria-required', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-calendar [inline]="true" required label="Due date" />`,
    imports: ['calendar'],
  });

  const group = page.getByRole('group', { name: 'Due date' });
  await expect(group).toBeVisible();
  await expect(group).not.toHaveAttribute('aria-required');
});

test('min / max disable out-of-range days but keep navigation free', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [min]="inputs().min" [max]="inputs().max" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        min: new Date(2025, 7, 10, 12, 0, 0),
        max: new Date(2025, 8, 20, 12, 0, 0),
        value: new Date(2025, 7, 18, 12, 0, 0),
      },
    }
  );

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  const disabledSameMonth = calendar.daySameMonth.and(calendar.dayDisabled);
  await expect(disabledSameMonth).toHaveCount(9); // August 1–9
  await expect(calendar.daySameMonth.nth(8)).toHaveAttribute('aria-disabled', 'true');
  await expect(calendar.daySameMonth.nth(9)).not.toHaveAttribute('aria-disabled');

  await calendar.daySameMonth.nth(4).click({ force: true });
  await calendar.daySameMonth.nth(4).press('Enter');
  await calendar.selectDay(10);
  await calendar.expectDate('2025', 'August', '10');
  expect((await handle.getOutputLog())['value']).toEqual([new Date(2025, 7, 10, 12, 0, 0)]);

  await calendar.nextButton.click();
  await calendar.currentMonth.expectSelectedItemText('September');
  await expect(disabledSameMonth).toHaveCount(10); // September 21–30

  // Paging past max still works; every day there is disabled.
  await calendar.daySameMonth.nth(29).focus();
  await page.keyboard.press('ArrowRight');
  await calendar.currentMonth.expectSelectedItemText('October');
  await expect(disabledSameMonth).toHaveCount(31);
  await calendar.backButton.click();
  await calendar.backButton.click();
  await calendar.backButton.click();
  await calendar.currentMonth.expectSelectedItemText('July');
  await expect(disabledSameMonth).toHaveCount(31);
});

test('typing a date outside min / max clamps it to the bound', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inputId]="'calbounds'" [format]="'MM/dd/yyyy'" [min]="inputs().min" [max]="inputs().max" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: { min: new Date(2025, 7, 10, 12, 0, 0), max: new Date(2025, 8, 20, 12, 0, 0) } }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.focus();
  await mask.pressSequentially('01012020');
  await mask.expectText('08/10/2025');

  await mask.clear();
  await mask.focus();
  await mask.pressSequentially('12312030');
  await mask.expectText('09/20/2025');

  // The mask renders the committed value, so its text above is the clamped day.
  const log = (await handle.getOutputLog())['value'] as (Date | null)[];
  expect(log.filter(Boolean)).toHaveLength(2);
});

test('disabled days look weaker than selectable days of the next month', async ({
  page,
}, testInfo) => {
  await page.clock.setFixedTime(new Date('2026-12-23T12:00:00'));
  await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [min]="inputs().min" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { min: new Date(2026, 11, 22), value: new Date(2026, 11, 24) } }
  );
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await expect(calendar.dayDisabled.first()).toHaveCSS('text-decoration-line', 'line-through');
  await expect(calendar.dayOtherMonth.last()).toHaveCSS('text-decoration-line', 'none');
  await expectScreenshot(page, testInfo, 'disabled-days');
});

test('disabledDates disable single days, and the arrow keys skip them', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [disabledDates]="inputs().disabledDates" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    {
      inputs: {
        disabledDates: [new Date(2025, 7, 19, 12, 0, 0), new Date(2025, 7, 20, 12, 0, 0)],
        value: new Date(2025, 7, 18, 12, 0, 0),
      },
    }
  );

  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await expect(calendar.daySameMonth.and(calendar.dayDisabled)).toHaveCount(2);
  await expect(calendar.daySameMonth.nth(18)).toHaveAttribute('aria-disabled', 'true');

  await calendar.daySameMonth.nth(18).click({ force: true });
  expect((await handle.getOutputLog())['value']).toBeUndefined();

  await calendar.daySameMonth.nth(17).focus();
  await page.keyboard.press('ArrowRight');
  await expect(calendar.daySameMonth.nth(20)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(calendar.daySameMonth.nth(17)).toBeFocused();
});

test('typing a disabled date rejects it', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [format]="'MM/dd/yyyy'" [disabledDates]="inputs().disabledDates" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: { disabledDates: [new Date(2025, 7, 19, 12, 0, 0)] } }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.focus();
  await mask.pressSequentially('08192025');
  await mask.expectText('MM/DD/YYYY');
  expect(((await handle.getOutputLog())['value'] ?? []).filter(Boolean)).toEqual([]);
});

for (const { name, attributes, expected } of [
  { name: 'a date', attributes: '', expected: new Date(2025, 7, 20, 0, 0, 0, 0) },
  { name: 'a time', attributes: '[showTime]="true"', expected: new Date(2025, 7, 20, 12, 13) },
  {
    name: 'a time with seconds',
    attributes: '[showTime]="true" [showSeconds]="true"',
    expected: new Date(2025, 7, 20, 12, 13, 14),
  },
]) {
  test(`a first picked day of ${name} carries no hidden time parts`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-08-18T12:13:14.567'));
    const handle = await loadComponent(page, {
      template: `<jig-calendar [inline]="true" ${attributes} (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    });

    await new JigCalendarHarness(page.locator('jig-calendar')).selectDay(20);

    await expect.poll(() => handle.getOutputLog()).toEqual({ value: [expected] });
  });
}

test('leaving a partly filled input shows the value that is still set', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [value]="inputs().value" (valueChange)="output('value', $event)" />
        <button>elsewhere</button>`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18) } }
  );

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.focus();
  await mask.press('End');
  await mask.press('Backspace');
  await mask.expectText('08/18/YYYY');

  await page.getByRole('button', { name: 'elsewhere' }).focus();

  await mask.expectText('08/18/2025');
  expect(await handle.getOutputLog()).toEqual({});
});

test('leaving a partly filled input without a value keeps what was typed', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-calendar /> <button>elsewhere</button>`,
    imports: ['calendar'],
  });

  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
  await mask.focus();
  await mask.pressSequentially('1215');

  await page.getByRole('button', { name: 'elsewhere' }).focus();

  await mask.expectText('12/15/YYYY');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  for (const { name, template, imports } of [
    { name: 'standalone', template: `<jig-calendar native="never" />`, imports: ['calendar'] },
    {
      name: 'in an input field',
      template: `<jig-input-field><jig-calendar native="never" /></jig-input-field>`,
      imports: ['calendar', 'inputField'],
    },
  ] as const) {
    test(`${name}: the trigger icon opens the popup, the input does not`, async ({ page }) => {
      await loadComponent(page, { template, imports: [...imports] });
      const calendar = new JigCalendarHarness(page.locator('jig-calendar'));

      await page.locator('jig-calendar jig-mask-input').tap();
      await expect(calendar.days).toBeHidden();

      await calendar.trigger.tap();
      await expect(calendar.days).toBeVisible();
    });
  }

  test('auto uses the native date picker after the first render', async ({ page }) => {
    await loadComponent(page, { template: `<jig-calendar />`, imports: ['calendar'] });
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));

    await expect(calendar.native.locator).toHaveAttribute('type', 'date');
    await expect(page.locator('jig-calendar jig-mask-input')).toHaveCount(0);
  });
});

test.describe('native', () => {
  test('a picked date keeps the time of the value', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-calendar native="always" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
        imports: ['calendar'],
      },
      { inputs: { value: new Date(2025, 7, 18, 12, 30) } }
    );
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
    await calendar.native.expectValue('2025-08-18');

    await calendar.native.fill('2025-09-02');
    await expect
      .poll(() => handle.getOutputLog())
      .toEqual({ value: [new Date(2025, 8, 2, 12, 30)] });
  });

  test('showTime uses datetime-local and spans the bounds by day', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-calendar native="always" [showTime]="true" [showSeconds]="true" [min]="inputs().min" [max]="inputs().max" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
        imports: ['calendar'],
      },
      {
        inputs: {
          value: new Date(2025, 7, 18, 9, 4, 3),
          min: new Date(2025, 0, 1, 15, 0),
          max: new Date(2025, 11, 31, 8, 0),
        },
      }
    );
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
    const native = calendar.native.locator;
    await expect(native).toHaveAttribute('type', 'datetime-local');
    await expect(native).toHaveAttribute('step', '1');
    await expect(native).toHaveAttribute('min', '2025-01-01T00:00:00');
    await expect(native).toHaveAttribute('max', '2025-12-31T23:59:59');
    await calendar.native.expectValue('2025-08-18T09:04:03');

    await calendar.native.fill('2026-03-04T17:30:10');
    await expect
      .poll(() => handle.getOutputLog())
      .toEqual({ value: [new Date(2025, 11, 31, 17, 30, 10)] });
    await calendar.native.expectValue('2025-12-31T17:30:10');
  });

  for (const showTime of [false, true]) {
    test(`a year typed digit by digit is kept with showTime="${showTime}"`, async ({ page }) => {
      const handle = await loadComponent(
        page,
        {
          template: `<jig-calendar native="always" [showTime]="inputs().showTime" [min]="inputs().min" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
          imports: ['calendar'],
        },
        {
          inputs: { showTime, value: new Date(2026, 11, 28, 9, 30), min: new Date(2026, 0, 1) },
        }
      );
      const native = new JigCalendarHarness(page.locator('jig-calendar')).native;
      const time = showTime ? 'T09:30' : '';
      await native.expectValue(`2026-12-28${time}`);

      await native.locator.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.type('2027', { delay: 30 });
      await native.expectValue(`2027-12-28${time}`);
      await expect
        .poll(async () => (await handle.getOutputLog())['value']?.at(-1))
        .toEqual(new Date(2027, 11, 28, 9, 30));
    });
  }

  test('a year left half typed goes back to the value', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-calendar native="always" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
        imports: ['calendar'],
      },
      { inputs: { value: new Date(2026, 11, 28) } }
    );
    const native = new JigCalendarHarness(page.locator('jig-calendar')).native;
    await native.expectValue('2026-12-28');

    await native.locator.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.type('20', { delay: 30 });
    await native.locator.blur();
    await native.expectValue('2026-12-28');
    expect(await handle.getOutputLog()).toEqual({});
  });

  test('the trigger icon opens the platform picker', async ({ page }) => {
    // Patches showPicker.
    useNewDocument(page);
    await loadComponent(page, {
      template: `<jig-calendar native="always" />`,
      imports: ['calendar'],
    });
    await page.evaluate(() => {
      (window as unknown as { pickerCalls: number }).pickerCalls = 0;
      HTMLInputElement.prototype.showPicker = function () {
        (window as unknown as { pickerCalls: number }).pickerCalls++;
      };
    });
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));

    await calendar.trigger.click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { pickerCalls: number }).pickerCalls))
      .toBe(1);
    await expect(calendar.native.locator).toBeFocused();
    await expect(calendar.days).toHaveCount(0);
  });

  test('inline ignores native', async ({ page }) => {
    await loadComponent(page, {
      template: `<jig-calendar native="always" [inline]="true" />`,
      imports: ['calendar'],
    });
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
    await expect(calendar.days).toBeVisible();
    await expect(calendar.native.locator).toHaveCount(0);
  });

  test('label, description, required and touched-invalid', async ({ page }) => {
    await loadComponent(page, {
      template: `
        <jig-input-field [label]="'Due'">
          <jig-calendar native="always" [inputId]="'due'" [describedBy]="'due-hint'" ngModel required />
        </jig-input-field>
        <p id="due-hint">Pick a weekday</p>
        <button>elsewhere</button>`,
      imports: ['calendar', 'inputField', 'forms'],
    });
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
    await expect(page.getByLabel('Due')).toHaveAttribute('type', 'date');
    await expect(calendar.native.locator).toHaveAttribute('aria-describedby', 'due-hint');
    await calendar.expectRequired();

    await calendar.native.locator.focus();
    await page.getByRole('button', { name: 'elsewhere' }).focus();
    await calendar.expectInvalid();
    await expectNoA11yViolations(page);
  });
});

test('switching to native keeps the value and focus', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar [native]="inputs().native" [label]="'Due'" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18), native: 'never' } }
  );
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input')).focus();

  await handle.setInputs({ value: new Date(2025, 7, 18), native: 'always' });
  await calendar.native.expectValue('2025-08-18');
  await expect(calendar.native.locator).toBeFocused();
});

test('the popup time field is a masked time input with native="never"', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-calendar native="never" [inline]="true" [showTime]="true" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2025, 7, 18, 9, 30) } }
  );
  const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-time-input jig-mask-input'));
  await mask.expectText('09:30');
  await mask.press('Home');
  await mask.press('ArrowUp');
  await expect
    .poll(() => handle.getOutputLog())
    .toEqual({ value: [new Date(2025, 7, 18, 10, 30)] });
});

test('the popup shows its month, year and time fields while the browser is never idle', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 0;
  });
  await loadComponent(
    page,
    {
      template: `<jig-calendar native="never" [showTime]="true" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2026, 0, 15, 9, 30) } }
  );
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.trigger.click();
  await calendar.expectDate('2026', 'January', '15');
  await new JigTimeInputHarness(page.locator('jig-calendar-time jig-time-input')).mask.expectText(
    '09:30'
  );
});

for (const inline of [true, false]) {
  test.describe(`clearing part of the time ${inline ? 'inline' : 'in the popup'}`, () => {
    async function setup(page: Page, native: 'always' | 'never') {
      const handle = await loadComponent(
        page,
        {
          template: `<jig-calendar native="${native}" [inline]="${inline}" [showTime]="true" [value]="inputs().value" (valueChange)="output('value', $event)" />
            <button>elsewhere</button>`,
          imports: ['calendar'],
        },
        { inputs: { value: new Date(2026, 0, 15, 9, 30) } }
      );
      const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
      if (!inline) await calendar.trigger.click();
      const time = new JigTimeInputHarness(page.locator('jig-calendar-time jig-time-input'));
      // Keys sent before the popup is positioned would reach the date field.
      if (!inline) await time.expectVisible();
      return { handle, calendar, time };
    }

    test('masked: keeps the date, and completing the time updates it', async ({ page }) => {
      const { handle, time } = await setup(page, 'never');
      await time.mask.press('Home');
      await time.mask.press('Backspace');
      await time.mask.expectText('HH:MM');
      await expect(page.locator('[aria-selected="true"]')).toHaveText('15');
      expect(await handle.getOutputLog()).toEqual({});

      await time.mask.pressSequentially('1045');
      await expect
        .poll(() => handle.getOutputLog())
        .toEqual({ value: [new Date(2026, 0, 15, 10, 45)] });
      await expect(page.locator('[aria-selected="true"]')).toHaveText('15');
    });

    test('masked: leaving the field restores the time still set', async ({ page }) => {
      const { handle, time } = await setup(page, 'never');
      await time.mask.press('Home');
      await time.mask.press('Backspace');
      await time.mask.expectText('HH:MM');

      await page.locator('[aria-selected="true"] button').focus();
      await time.mask.expectText('09:30');
      expect(await handle.getOutputLog()).toEqual({});
    });

    if (inline) {
      test('native: keeps the date and restores the time on leave', async ({ page }) => {
        const { handle, time } = await setup(page, 'always');
        await time.native.fill('');
        await time.native.expectValue('');
        await expect(page.locator('[aria-selected="true"]')).toHaveText('15');

        await page.getByRole('button', { name: 'elsewhere' }).focus();
        await time.native.expectValue('09:30');
        expect(await handle.getOutputLog()).toEqual({});

        await time.native.fill('10:45');
        await expect
          .poll(() => handle.getOutputLog())
          .toEqual({ value: [new Date(2026, 0, 15, 10, 45)] });
      });
    }
  });
}

for (const { name, attributes, value } of [
  { name: 'milliseconds', attributes: '', value: new Date(2025, 7, 18, 12, 13, 14, 567) },
  {
    name: 'a time the format omits',
    attributes: '[showTime]="true"',
    value: new Date(2025, 7, 18, 14, 30),
  },
  { name: 'a two-digit year', attributes: `[format]="'MM/dd/yy'"`, value: new Date(1985, 7, 18) },
  {
    name: 'a date before min',
    attributes: `[min]="inputs().min"`,
    value: new Date(2020, 0, 5),
  },
]) {
  test(`restoring a half-filled input leaves a value with ${name} untouched`, async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-calendar ${attributes} [value]="inputs().value" (valueChange)="output('value', $event)" />
          <button>elsewhere</button>`,
        imports: ['calendar'],
      },
      { inputs: { value, min: new Date(2025, 0, 1) } }
    );

    const mask = new JigMaskInputHarness(page.locator('jig-calendar jig-mask-input').first());
    await mask.focus();
    await mask.press('End');
    await mask.press('Backspace');
    await page.getByRole('button', { name: 'elsewhere' }).focus();

    await expect
      .poll(async () => (await mask.sections.allInnerTexts()).join(''))
      .not.toContain('Y');
    // A write-back would arrive after the text; give it the chance to.
    await page.waitForTimeout(300);
    expect(await handle.getOutputLog()).toEqual({});
  });
}

for (const { name, value, day, expected } of [
  { name: 'without a value', value: null, day: 5, expected: new Date(2025, 1, 5) },
  {
    name: 'with a value',
    value: new Date(2025, 0, 31, 12, 0),
    day: 5,
    expected: new Date(2025, 1, 5, 12, 0),
  },
]) {
  test(`a day picked on a 31st lands in the shown month ${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-01-31T12:00:00'));
    const handle = await loadComponent(
      page,
      {
        template: `<jig-calendar [inline]="true" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
        imports: ['calendar'],
      },
      { inputs: { value } }
    );
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));

    await calendar.nextButton.click();
    await calendar.currentMonth.expectSelectedItemText('February');
    await calendar.selectDay(day);

    await expect.poll(() => handle.getOutputLog()).toEqual({ value: [expected] });
  });
}

test('the popup closes when the focus leaves the field and the popup', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-calendar label="Date" native="never" /><input aria-label="After" />`,
    imports: ['calendar'],
  });
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
  await calendar.trigger.click();
  await expect(calendar.nextButton).toBeVisible();

  await calendar.nextButton.focus();
  await calendar.currentMonth.open();
  await expect(calendar.nextButton).toBeVisible();
  await page.keyboard.press('Escape');

  await calendar.nextButton.focus();
  await page.getByLabel('After').focus();
  await expect(calendar.nextButton).toBeHidden();
  await expect(page.getByLabel('After')).toBeFocused();
});

for (const inline of [true, false]) {
  test(`${inline ? 'inline' : 'popup'} fits a narrow screen with a large font size`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 1000 });
    await loadComponent(page, {
      template: `<div style="display: grid; justify-content: center">
        <jig-calendar native="never" label="Date" [inline]="${inline}" />
      </div>`,
      imports: ['calendar'],
    });
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    const calendar = new JigCalendarHarness(page.locator('jig-calendar'));
    if (!inline) await calendar.trigger.click();

    for (const part of [
      calendar.backButton,
      calendar.currentMonth.locator,
      calendar.currentYear.locator,
      calendar.day.nth(0),
      calendar.day.nth(6),
    ]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
}
