import test, { expect, type Locator, type Page } from '../helper/test';
import { JigEditorHarness, JigInputFieldHarness, JigInputHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

function inputField(page: Page, locator: Locator = page.locator('jig-input-field')) {
  return new JigInputFieldHarness(locator, field => ({
    input: new JigInputHarness(field.locator('input')),
  }));
}

test('label names the projected input and clicking it focuses the input', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Full name'">
        <input jigInput />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });

  const field = inputField(page);
  const { input } = field.children;
  const inputId = await input.locator.getAttribute('id');
  await expect(field.label).toHaveAttribute('for', inputId!);

  await field.label.click();
  await input.expectFocused();
});

test('label names a projected select and clicking it focuses the select', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Stage'">
        <jig-select [options]="[{ value: 'a', label: 'Lead' }]" />
      </jig-input-field>`,
    imports: ['inputField', 'select'],
  });

  const combobox = page.getByRole('combobox', { name: 'Stage' });
  await expect(combobox).toBeVisible();

  await inputField(page).label.click();
  await expect(combobox).toBeFocused();
});

test('label names a projected calendar and clicking it focuses its input', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Close date'">
        <jig-calendar />
      </jig-input-field>`,
    imports: ['inputField', 'calendar'],
  });

  const input = page.getByRole('textbox', { name: 'Close date' });
  await expect(input).toHaveCount(1);
  await expect(input).not.toHaveAttribute('aria-label');

  await inputField(page).label.click();
  await expect(input).toBeFocused();
});

test('label names a projected editable select input', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'City'">
        <jig-select [editable]="true" [options]="[{ value: 'b', label: 'Berlin' }]">
          <input jigInput />
        </jig-select>
      </jig-input-field>`,
    imports: ['inputField', 'select', 'input'],
  });

  await expect(page.getByRole('combobox', { name: 'City' })).toBeVisible();
});

test('labelledBy adds to the field label instead of replacing it', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <span id="hint">(optional)</span>
      <jig-input-field style="width: 240px" [label]="'Nickname'" [labelledBy]="'hint'">
        <input jigInput />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });

  await expect(inputField(page).children.input.locator).toHaveAccessibleName('Nickname (optional)');
});

test('clear button empties the projected input and keeps an accessible name', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Search'" [showClearButton]="true">
        <input jigInput value="hello" />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });

  const field = inputField(page);
  const { input } = field.children;
  await input.fill('hello');
  await expect(field.clearButton).toHaveAttribute('aria-label', /.+/);

  await field.clear();
  await input.expectValue('');
});

test('invalid forces the invalid look on the field chrome', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 240px" [label]="'Email'" [invalid]="inputs().invalid">
        <input jigInput />
      </jig-input-field>`,
      imports: ['inputField', 'input'],
    },
    { inputs: { invalid: false } }
  );

  const field = inputField(page);
  const invalidClass = new RegExp(field.classes.invalid.slice(1));
  await expect(field.root).not.toHaveClass(invalidClass);

  await handle.setInputs({ invalid: true });
  await expect(field.root).toHaveClass(invalidClass);
});

test('an invalid form only marks the fields whose own control is invalid', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <form style="display: flex; flex-direction: column; gap: 1.5rem; width: 240px">
        <jig-input-field data-testid="required" [label]="'Required'">
          <input jigInput name="req" ngModel required />
        </jig-input-field>
        <jig-input-field data-testid="optional" [label]="'Optional'">
          <input jigInput name="opt" ngModel />
        </jig-input-field>
        <jig-input-field data-testid="forced" [label]="'Forced'" [invalid]="true">
          <input jigInput name="forced" ngModel />
        </jig-input-field>
      </form>`,
    imports: ['inputField', 'input', 'forms'],
  });

  for (const name of ['req', 'opt', 'forced']) {
    await page.locator(`input[name="${name}"]`).focus();
  }
  await page.locator('input[name="forced"]').blur();
  await page.mouse.move(0, 0);
  await expect(page.locator('form')).toHaveClass(/ng-invalid/);
  await expect(page.locator('form')).toHaveClass(/ng-touched/);

  const borderColor = (testId: string) =>
    inputField(page, page.getByTestId(testId)).root.evaluate(
      el => getComputedStyle(el).borderTopColor
    );

  await expect
    .poll(async () => {
      const [required, optional, forced] = await Promise.all(
        ['required', 'optional', 'forced'].map(borderColor)
      );
      return { optionalIsInvalid: optional === required, forcedIsInvalid: forced === required };
    })
    .toEqual({ optionalIsInvalid: false, forcedIsInvalid: true });
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Full name'" [showClearButton]="true">
        <input jigInput value="Ada" />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });

  await inputField(page).children.input.expectVisible();
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [label]="'Full name'">
        <input jigInput />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });
  await expectScreenshot(page, testInfo);
});

test('readonly hides the clear button so the value cannot be wiped', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field
        style="width: 240px"
        [label]="'Search'"
        [showClearButton]="true"
        [readonly]="inputs().readonly"
      >
        <input jigInput value="hello" [readOnly]="inputs().readonly" />
      </jig-input-field>`,
      imports: ['inputField', 'input'],
    },
    { inputs: { readonly: true } }
  );

  const field = inputField(page);
  const { input } = field.children;
  await expect(field.clearButton).toHaveCount(0);
  await input.expectValue('hello');

  await handle.setInputs({ readonly: false });
  await field.clear();
  await input.expectValue('');
});

test('labelledBy reaches a projected select too', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <span id="hint">(required)</span>
      <jig-input-field style="width: 240px" [label]="'Stage'" [labelledBy]="'hint'">
        <jig-select [options]="[{ value: 'a', label: 'Lead' }]" />
      </jig-input-field>`,
    imports: ['inputField', 'select'],
  });

  await expect(page.getByRole('combobox')).toHaveAccessibleName('Stage (required)');
});

test('the field label follows an id set on the projected input', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <label for="nick">External</label>
      <jig-input-field style="width: 240px" [label]="'Nickname'">
        <input jigInput id="nick" />
      </jig-input-field>`,
    imports: ['inputField', 'input'],
  });

  const field = inputField(page);
  await expect(field.children.input.locator).toHaveAttribute('id', 'nick');
  await expect(field.label).toHaveAttribute('for', 'nick');
});

for (const { name, attributes, value, cleared } of [
  { name: 'select', attributes: '', value: 'a', cleared: null },
  { name: 'multiple select', attributes: '[multiple]="true"', value: ['a'], cleared: [] },
  { name: 'editable select', attributes: '[editable]="true"', value: 'Lead', cleared: null },
]) {
  test(`clear button empties a projected ${name}`, async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `
          <jig-input-field style="width: 240px" [label]="'Stage'" [showClearButton]="true">
            <jig-select ${attributes} [options]="[{ value: 'a', label: 'Lead' }]"
              [value]="inputs().value" (valueChange)="output('value', $event)" />
          </jig-input-field>`,
        imports: ['inputField', 'select'],
      },
      { inputs: { value } }
    );

    await inputField(page, page.locator('jig-input-field').first()).clear();

    await expect.poll(() => handle.getOutputLog()).toEqual({ value: [cleared] });
  });
}

for (const state of ['readonly', 'disabled']) {
  test(`a ${state} select offers no clear button`, async ({ page }) => {
    await loadComponent(page, {
      template: `
        <jig-input-field style="width: 240px" [showClearButton]="true">
          <jig-select [${state}]="true" [options]="[{ value: 'a', label: 'Lead' }]" [value]="'a'" />
        </jig-input-field>`,
      imports: ['inputField', 'select'],
    });

    await expect(page.getByRole('combobox')).toHaveText('Lead');
    await expect(inputField(page, page.locator('jig-input-field').first()).clearButton).toHaveCount(
      0
    );
  });
}

for (const { name, attributes, value } of [
  { name: 'select', attributes: '', value: 'a' },
  { name: 'filtered select', attributes: '[filter]="true"', value: 'a' },
  { name: 'multiple select', attributes: '[multiple]="true"', value: ['a'] },
  { name: 'editable select', attributes: '[editable]="true"', value: 'Lead' },
]) {
  test(`the clear button of a ${name} exists only while it has a value`, async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `
          <jig-input-field style="width: 240px" [showClearButton]="true">
            <jig-select ${attributes} [options]="[{ value: 'a', label: 'Lead' }]" [value]="inputs().value" />
          </jig-input-field>`,
        imports: ['inputField', 'select'],
      },
      { inputs: { value: null } }
    );
    const field = inputField(page, page.locator('jig-input-field').first());

    await expect(page.getByRole('combobox')).toBeVisible();
    await expect(field.clearButton).toHaveCount(0);

    await handle.setInputs({ value });
    await expect(field.clearButton).toBeVisible();

    await field.clear();
    await expect(field.clearButton).toHaveCount(0);
  });

  test(`the clear button of a ${name} sits right before the chevron`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
        <jig-input-field style="width: 240px" [showClearButton]="true">
          <span>@</span>
          <jig-select ${attributes} [options]="[{ value: 'a', label: 'Lead' }]" [value]="inputs().value" />
          <span id="suffix">kg</span>
        </jig-input-field>`,
        imports: ['inputField', 'select'],
      },
      { inputs: { value } }
    );
    const field = inputField(page, page.locator('jig-input-field').first());
    const chevron = page.locator('jig-select jig-icon').last();

    const button = (await field.clearButton.boundingBox())!;
    const icon = (await chevron.boundingBox())!;
    const suffix = (await page.locator('#suffix').boundingBox())!;
    const control = (await page.getByRole('combobox').boundingBox())!;
    expect(button.x).toBeGreaterThanOrEqual(control.x + control.width - 1);
    expect(button.x + button.width).toBeLessThanOrEqual(icon.x + 1);
    expect(icon.x - (button.x + button.width)).toBeLessThan(16);
    expect(icon.x + icon.width).toBeLessThanOrEqual(suffix.x + 1);
  });
}

test('clear button stays visible next to the empty filter of its select', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-input-field style="width: 240px" [showClearButton]="true">
      <jig-select [filter]="true" [options]="[{ value: 'a', label: 'Lead' }]" [value]="'a'" />
    </jig-input-field>`,
    imports: ['inputField', 'select'],
  });

  const field = inputField(page, page.locator('jig-input-field').first());
  await expect(field.clearButton).toBeVisible();

  await page.getByRole('combobox').click();
  await expect(page.getByRole('option')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toBeHidden();

  await expect(field.clearButton).toBeVisible();
});

test('a disabled field offers no clear button for its select', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [showClearButton]="true" [disabled]="true">
        <jig-select [options]="[{ value: 'a', label: 'Lead' }]" [value]="'a'" />
      </jig-input-field>`,
    imports: ['inputField', 'select'],
  });

  await expect(page.getByRole('combobox')).toHaveText('Lead');
  await expect(inputField(page, page.locator('jig-input-field').first()).clearButton).toHaveCount(
    0
  );
});

for (const order of ['select first', 'input first']) {
  test(`in a field with a select and a text input (${order}) the button clears the text`, async ({
    page,
  }) => {
    const select = `<jig-select style="width: 80px" [options]="[{ value: 'a', label: 'Lead' }]"
      [value]="'a'" (valueChange)="output('value', $event)" />`;
    const input = `<input jigInput aria-label="Text" />`;
    const handle = await loadComponent(page, {
      template: `<jig-input-field style="width: 300px" [showClearButton]="true">
        ${order === 'select first' ? select + input : input + select}
      </jig-input-field>`,
      imports: ['inputField', 'select', 'input'],
    });
    const field = inputField(page, page.locator('jig-input-field').first());
    const text = page.getByRole('textbox', { name: 'Text' });

    await text.fill('12345');
    await field.clear();

    await expect(text).toHaveValue('');
    expect(await handle.getOutputLog()).toEqual({});
  });
}

test('clearing a select with a projected input ends on null and keeps the list closed', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-input-field style="width: 240px" [showClearButton]="true">
          <jig-select [editable]="true" [options]="[{ value: 'a', label: 'Lead' }]"
            [value]="inputs().value" (valueChange)="output('value', $event)">
            <input jigInput />
          </jig-select>
        </jig-input-field>`,
      imports: ['inputField', 'select', 'input'],
    },
    { inputs: { value: 'Lead' } }
  );
  const field = inputField(page, page.locator('jig-input-field').first());

  await field.clear();

  await expect.poll(() => handle.getOutputLog()).toEqual({ value: [null] });
  await expect(page.getByRole('combobox')).toHaveValue('');
  await expect(page.getByRole('combobox')).toBeFocused();
  await expect(page.getByRole('option')).toBeHidden();
});

test('Enter on the clear button of a select clears instead of opening the list', async ({
  page,
}) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px" [showClearButton]="true">
        <jig-select [options]="[{ value: 'a', label: 'Lead' }]" [value]="'a'"
          (valueChange)="output('value', $event)" />
      </jig-input-field>`,
    imports: ['inputField', 'select'],
  });
  const field = inputField(page, page.locator('jig-input-field').first());

  await field.clearButton.focus();
  await page.keyboard.press('Enter');

  await expect.poll(() => handle.getOutputLog()).toEqual({ value: [null] });
  await expect(page.getByRole('option')).toBeHidden();
});

test('a click on a button inside the field is not forwarded', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 400px" [label]="'Tags'">
        <jig-tag-input [value]="['one', 'two', 'three']" (valueChange)="output('value', $event)" />
        <button id="extra" type="button" (click)="output('extra', true)">Filter</button>
      </jig-input-field>`,
    imports: ['inputField', 'tagInput'],
  });

  await page.locator('#extra').click();
  await expect.poll(() => handle.getOutputLog()).toEqual({ extra: [true] });

  await page.getByRole('button', { name: /two/ }).click();
  await expect
    .poll(() => handle.getOutputLog())
    .toEqual({ extra: [true], value: [['one', 'three']] });
});

test('a button next to a calendar does not open the calendar', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 300px" [label]="'Date'">
        <jig-calendar />
        <button id="extra" type="button" (click)="output('extra', true)">Today</button>
      </jig-input-field>`,
    imports: ['inputField', 'calendar'],
  });

  await page.locator('#extra').click();
  await expect.poll(() => handle.getOutputLog()).toEqual({ extra: [true] });
  await expect(page.locator('jig-calendar :focus')).toHaveCount(0);
  await expect(page.getByRole('grid')).toBeHidden();
});

test('a click into an editor inside the field only places the cursor', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field style="width: 400px" [label]="'Notes'">
        <jig-editor [tools]="['bold', 'italic', 'link']" [value]="'<p>Hello</p>'" />
      </jig-input-field>`,
    imports: ['inputField', 'editor'],
  });
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();

  await editor.content.click();
  await expect(editor.content).toBeFocused();
  await editor.expectToolPressed('Bold', false);

  await editor.tool('Italic').click();
  await editor.expectToolPressed('Italic', true);
  await editor.expectToolPressed('Bold', false);

  await editor.content.blur();
  const toolbar = (await editor.toolbar.boundingBox())!;
  await page.mouse.click(toolbar.x + toolbar.width - 4, toolbar.y + toolbar.height / 2);
  await expect(editor.content).toBeFocused();
  await editor.expectToolPressed('Bold', false);

  await editor.content.blur();
  await inputField(page).label.click();
  await expect(editor.content).toBeFocused();
});

test('a click on the empty area focuses custom content without pressing it', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 300px">
        <span id="first" role="button" tabindex="0" (click)="output('pressed', 'first')">One</span>
        <span id="second" role="button" tabindex="-1" (click)="output('pressed', 'second')">Two</span>
      </jig-input-field>`,
    imports: ['inputField'],
  });
  const root = inputField(page).root;
  const box = (await root.boundingBox())!;

  await root.click({ position: { x: box.width - 5, y: box.height / 2 } });
  await expect(page.locator('#first')).toBeFocused();
  expect(await handle.getOutputLog()).toEqual({});

  await page.locator('#second').click();
  await expect.poll(() => handle.getOutputLog()).toEqual({ pressed: ['second'] });
});

for (const labelKind of ['in', 'floatIn']) {
  test(`scrolled textarea text stays out of the label strip (${labelKind})`, async ({ page }) => {
    await loadComponent(page, {
      template: `
        <jig-input-field style="width: 240px" [label]="'Notes'" labelKind="${labelKind}">
          <textarea jigInput rows="3" [value]="'a\\nb\\nc\\nd\\ne\\nf\\ng'"></textarea>
        </jig-input-field>`,
      imports: ['inputField', 'input'],
    });
    const { root } = inputField(page);
    const textarea = page.locator('textarea');
    await textarea.evaluate(el => (el.scrollTop = 20));

    const padding = await root.evaluate(el => parseFloat(getComputedStyle(el).paddingTop));
    const field = (await root.boundingBox())!;
    const text = (await textarea.boundingBox())!;
    expect(padding).toBeGreaterThan(15);
    expect(text.y).toBeGreaterThanOrEqual(field.y + padding);

    await root.click({ position: { x: field.width - 20, y: 6 } });
    await expect(textarea).toBeFocused();
  });
}

test('fits its container without a border-box reset in the app', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <div style="width: 320px">
        <jig-input-field labelKind="over" [label]="'A label that is far too long for its field '.repeat(3)">
          <input jigInput />
        </jig-input-field>
      </div>`,
    imports: ['inputField', 'input'],
  });
  const removedResets = await page.evaluate(() => {
    let removed = 0;
    for (const sheet of document.styleSheets) {
      const index = [...sheet.cssRules].findIndex(
        rule => rule instanceof CSSStyleRule && rule.selectorText.startsWith('*')
      );
      if (index < 0) continue;
      sheet.deleteRule(index);
      removed++;
    }
    return removed;
  });
  expect(removedResets).toBe(1);
  await expect(page.locator('body')).toHaveCSS('box-sizing', 'border-box');

  const { root, label } = inputField(page);
  const { width, height } = (await root.boundingBox())!;
  expect(width).toBe(320);
  const controlHeight = await root.evaluate(el => parseFloat(getComputedStyle(el).minHeight));
  expect(height).toBeCloseTo(controlHeight, 0);
  expect((await label.boundingBox())!.width).toBeLessThanOrEqual(320);
});

test('labelFor points the label at another element than the projected control', async ({
  page,
}) => {
  await loadComponent(page, {
    template: `
      <jig-input-field label="Name" labelFor="custom">
        <div><input id="custom" /></div>
      </jig-input-field>`,
    imports: ['inputField'],
  });
  await page.getByText('Name').click();
  await expect(page.locator('#custom')).toBeFocused();
});
