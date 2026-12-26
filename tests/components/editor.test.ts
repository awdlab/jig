import test, { expect } from '@playwright/test';
import { JigEditorHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { overflows, pressTab } from '../helper/tab';
import { expectScreenshot } from '../helper/screenshot';

type Handle = Awaited<ReturnType<typeof loadComponent>>;

/** Waits for the editor's latest emitted value; it emits on every change. */
async function expectValue(handle: Handle, html: string) {
  await expect
    .poll(async () => ((await handle.getOutputLog()) as { value?: string[] }).value?.at(-1))
    .toBe(html);
}

const TEMPLATE = `<jig-editor
  label="Notes"
  placeholder="Write something…"
  [value]="inputs().value"
  [readonly]="inputs().readonly"
  [disabled]="inputs().disabled"
  (valueChange)="output('value', $event)"
/>`;

test('typing emits the HTML value', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '', readonly: false, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.type('Hello');
  await editor.expectContent('Hello');
  await expectValue(handle, '<p>Hello</p>');
});

test('overflowing content adds no tab stop of its own', async ({ page }) => {
  const inputs = { value: '<p>Line</p>'.repeat(40), readonly: false, disabled: false };
  const handle = await loadComponent(
    page,
    {
      template: `<button id="before">Before</button><div style="display: grid; height: 14rem">${TEMPLATE}</div>`,
      imports: ['editor'],
    },
    { inputs }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  const scroller = editor.content.locator('..');
  await expect.poll(() => scroller.evaluate(overflows)).toBe(true);

  for (const readonly of [false, true]) {
    await test.step(readonly ? 'readonly' : 'editable', async () => {
      await handle.setInputs({ ...inputs, readonly });
      await expect(editor.content).toHaveAttribute('contenteditable', String(!readonly));
      // The last toolbar button is the stop before the document while the toolbar is enabled.
      const before = readonly ? page.locator('#before') : editor.toolbar.getByRole('button').last();
      await before.focus();
      await pressTab(page);
      await expect(editor.content).toBeFocused();
    });
  }

  await test.step('disabled content keeps the native stop', async () => {
    await handle.setInputs({ ...inputs, disabled: true });
    await expect(scroller).not.toHaveAttribute('tabindex');
  });
});

test('toolbar formats the selection and reports its state', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '<p>Hello</p>', readonly: false, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+a');
  await editor.tool('Bold').click();
  await editor.expectToolPressed('Bold', true);
  await expectValue(handle, '<p><strong>Hello</strong></p>');
  await page.mouse.move(600, 400);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expectScreenshot(page, testInfo, 'bold');

  await editor.tool('Bold').click();
  await editor.expectToolPressed('Bold', false);
  await editor.tool('Heading 2').click();
  await expectValue(handle, '<h2>Hello</h2>');
});

test('applies a link from the link form', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '<p>Docs</p>', readonly: false, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+a');
  await editor.tool('Link').click();
  await expect(editor.linkInput).toBeFocused();
  const button = (await editor.tool('Link').boundingBox())!;
  const field = (await editor.linkInput.boundingBox())!;
  expect(field.y).toBeGreaterThan(button.y + button.height);
  expect(Math.abs(field.x - button.x)).toBeLessThan(24);
  await editor.linkInput.fill('https://example.com');
  await editor.linkInput.press('Enter');
  const log = (await handle.getOutputLog()) as { value: string[] };
  expect(log.value.at(-1)).toContain('href="https://example.com"');
});

test('readonly and disabled editors refuse edits', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '<p>Locked</p>', readonly: true, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await expect(editor.content).toHaveAttribute('contenteditable', 'false');
  await expect(editor.tool('Bold')).toBeDisabled();
});

test('loadFailed reports that Tiptap could not be loaded', async ({ page }) => {
  await page.route('**/*.js', async route => {
    const response = await route.fetch();
    const isTiptap = (await response.text()).includes('@tiptap+starter-kit');
    await (isTiptap ? route.abort() : route.fulfill({ response }));
  });
  const errors: Error[] = [];
  page.on('pageerror', error => errors.push(error));
  const handle = await loadComponent(page, {
    template: `<jig-editor label="Notes" value="<p>Hi</p>" (loadFailed)="output('failed', $event.name)" />`,
    imports: ['editor'],
  });
  await expect.poll(async () => (await handle.getOutputLog())['failed']).toEqual(['TypeError']);
  expect(errors).toEqual([]);
  // Requests still in flight would fail in the route handler once the page closes.
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('footer template counts words and characters', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-editor label="Notes" [value]="inputs().value">
        <ng-template #footer let-words="words" let-characters="characters">
          <span data-testid="footer">{{ words }} words, {{ characters }} characters</span>
        </ng-template>
      </jig-editor>`,
      imports: ['editor'],
    },
    { inputs: { value: '<h2>Hello</h2><p>big world</p>' } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  const footer = page.getByTestId('footer');
  await expect(footer).toHaveText('3 words, 14 characters');
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.type(' again');
  await expect(footer).toHaveText('4 words, 20 characters');
});

test('footer can be passed through templateFooter', async ({ page }) => {
  await loadComponent(page, {
    template: `<ng-template #counter let-characters="characters">
          <span data-testid="footer">{{ characters }} / 280</span>
        </ng-template>
        <jig-editor label="Notes" value="<p>Hi</p>" [templateFooter]="counter" />`,
    imports: ['editor'],
  });
  await new JigEditorHarness(page.locator('jig-editor')).expectReady();
  await expect(page.getByTestId('footer')).toHaveText('2 / 280');
});

test('is accessible', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '<p>Hello</p>', readonly: false, disabled: false } }
  );
  await new JigEditorHarness(page.locator('jig-editor')).expectReady();
  await expectNoA11yViolations(page);
});

test('tools and features decide what the document keeps', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-editor label="Notes" [value]="inputs().value" [tools]="inputs().tools" [features]="['heading2']" />`,
      imports: ['editor'],
    },
    {
      inputs: {
        value: '<h1>One</h1><h2>Two</h2><blockquote><p>Quote</p></blockquote>',
        tools: ['bold'],
      },
    }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await expect(editor.toolbar.getByRole('button')).toHaveCount(1);
  await expect(editor.content.locator('h2')).toHaveText('Two');
  await expect(editor.content.locator('h1, blockquote')).toHaveCount(0);

  await handle.setInputs({
    value: '<h1>One</h1><h2>Two</h2><blockquote><p>Quote</p></blockquote>',
    tools: ['bold', 'blockquote'],
  });
  await expect(editor.content.locator('blockquote')).toHaveText('Quote');
  await expect(editor.content.locator('h1')).toHaveCount(0);
});

test('markdownShortcuts turns the markdown typing rules off', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-editor label="Notes" [markdownShortcuts]="inputs().markdown" (valueChange)="output('value', $event)" />`,
      imports: ['editor'],
    },
    { inputs: { markdown: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.type('- *62*');
  await expectValue(handle, '<p>- *62*</p>');
  await page.keyboard.press('ControlOrMeta+a');
  await editor.tool('Bold').click();
  await expectValue(handle, '<p><strong>- *62*</strong></p>');

  await handle.setInputs({ markdown: true });
  await expect(editor.tool('Undo')).toBeDisabled();
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.type('- *62*');
  await expect(editor.content.locator('li em')).toHaveText('62');
});

test('format markdown reads and writes the value as Markdown', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-editor label="Notes" [format]="inputs().format" [value]="inputs().value" [tools]="inputs().tools" [markdownShortcuts]="false" (valueChange)="output('value', $event)" />`,
      imports: ['editor'],
    },
    {
      inputs: {
        format: 'markdown',
        value: '## One\n\n**two** `three`',
        tools: ['bold', 'heading2'],
      },
    }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await expect(editor.content.locator('h2')).toHaveText('One');
  await expect(editor.content.locator('strong')).toHaveText('two');
  await expect(editor.content.locator('p')).toHaveText('two three');
  await expect(editor.content.locator('code')).toHaveCount(0);

  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('- 5 °C *62*');
  const saved = '## One\n\n**two** three\n\n\\- 5 °C \\*62\\*';
  await expectValue(handle, saved);

  await test.step('the emitted value keeps the caret, and loads again as typed', async () => {
    const inputs = { format: 'markdown', tools: ['bold', 'heading2'] };
    await handle.setInputs({ ...inputs, value: saved });
    await page.keyboard.type('!');
    await expectValue(handle, `${saved}!`);
    await handle.setInputs({ ...inputs, value: '' });
    await expect(editor.content).toHaveText('');
    await handle.setInputs({ ...inputs, value: saved });
    await expect(editor.content.locator('p').last()).toHaveText('- 5 °C *62*');
  });

  await test.step('switching the format reads the value again', async () => {
    await handle.setInputs({ format: 'html', tools: ['bold'], value: '<p>*a* <b>b</b></p>' });
    await expect(editor.content).toHaveText('*a* b');
    await expect(editor.content.locator('strong')).toHaveText('b');
  });
});

test('popover overflow collapses the tools that do not fit', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-editor style="width: 16rem" label="Notes" toolbarOverflow="popover" />`,
    imports: ['editor'],
  });
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.toolbar.getByRole('button', { name: 'Show more' }).click();
  await expect(page.locator('jig-popover').getByRole('button', { name: 'Link' })).toBeVisible();
});

test('a toolbar template renders and runs the tools', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-editor label="Notes" value="<p>Hi</p>" [tools]="['bold', '|', 'italic']">
      <ng-template #toolbar let-tools>
        @for (tool of tools; track $index) {
          @if (tool !== '|') {
            <button data-testid="tool" [attr.aria-pressed]="tool.active" (mousedown)="$event.preventDefault()" (click)="tool.run($event)">{{ tool.name }}</button>
          }
        }
      </ng-template>
    </jig-editor>`,
    imports: ['editor'],
  });
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await expect(page.getByTestId('tool')).toHaveText(['Bold', 'Italic']);
  await expect(editor.toolbar).toHaveCount(0);
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.getByTestId('tool').first().click();
  await expect(editor.content.locator('strong')).toHaveText('Hi');
  await expect(page.getByTestId('tool').first()).toHaveAttribute('aria-pressed', 'true');
});

test('jig-editor-toolbar moves the toolbar out of the editor', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-editor-toolbar data-testid="outlet" [editor]="notes" />
      <jig-editor #notes label="Notes" value="<p>Hi</p>" [tools]="['bold', 'link']" />`,
    imports: ['editor'],
  });
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  const outlet = page.getByTestId('outlet');
  await expect(editor.toolbar).toHaveCount(0);
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+a');
  await outlet.getByRole('button', { name: 'Bold' }).click();
  await expect(editor.content.locator('strong')).toHaveText('Hi');
  await expect(outlet.getByRole('button', { name: 'Bold' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await outlet.getByRole('button', { name: 'Link' }).click();
  await expect(editor.linkInput).toBeFocused();
  const button = (await outlet.getByRole('button', { name: 'Link' }).boundingBox())!;
  const field = (await editor.linkInput.boundingBox())!;
  expect(field.y).toBeGreaterThan(button.y + button.height);
});

test('Tab leaves a list unchanged unless captureTab is set', async ({ page }) => {
  const list = '<ul><li><p>One</p></li><li><p>Two</p></li></ul>';
  const handle = await loadComponent(
    page,
    {
      template: `<input data-testid="before" />
        <jig-editor label="Notes" [value]="inputs().value" [tools]="['bulletList']" [captureTab]="inputs().captureTab" />
        <input data-testid="after" />`,
      imports: ['editor'],
    },
    { inputs: { value: list, captureTab: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  const nested = editor.content.locator('li li');
  const last = editor.content.getByText('Two');

  await last.click();
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('after')).toBeFocused();
  await last.click();
  await page.keyboard.press('Shift+Tab');
  await expect(editor.content).not.toBeFocused();
  await expect(nested).toHaveCount(0);
  await expect(editor.content.locator('li')).toHaveCount(2);

  await handle.setInputs({ value: list, captureTab: true });
  await last.click();
  await page.keyboard.press('Tab');
  await expect(nested).toHaveText('Two');
  await page.keyboard.press('Shift+Tab');
  await expect(nested).toHaveCount(0);
  await expect(editor.content).toBeFocused();
});

test('the whole document area takes clicks', async ({ page }) => {
  await loadComponent(page, { template: `<jig-editor label="Notes" />`, imports: ['editor'] });
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  const area = page.locator('jig-editor .jig-editor-content');
  const box = (await area.boundingBox())!;
  await page.mouse.click(box.x + box.width - 4, box.y + box.height - 4);
  await expect(editor.content).toBeFocused();
});

for (const modal of [true, false]) {
  test(`Escape in the text closes a ${modal ? 'modal' : 'non-modal'} dialog, in the link field only the link form`, async ({
    page,
  }) => {
    await loadComponent(page, {
      template: `<jig-dialog title="Notes" [modal]="${modal}" [open]="true">
        <ng-template #content><jig-editor label="Notes" value="<p>Hi</p>" /></ng-template>
      </jig-dialog>`,
      imports: ['editor', 'dialog'],
    });
    const editor = new JigEditorHarness(page.locator('jig-editor'));
    await editor.expectReady();
    await editor.content.click();
    // No hover: the button's tooltip would take the Escape meant for the dialog.
    await editor.tool('Link').dispatchEvent('click');
    await expect(editor.linkInput).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(editor.linkInput).toBeHidden();
    await expect(editor.content).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(editor.content).toBeHidden();
  });
}

const TABLE = `<table>
  <thead><tr><th>Fruit</th><th>Boxes</th><th>Weight</th></tr></thead>
  <tbody>
    <tr><td><b>Apples</b></td><td>1</td><td>25 kg</td></tr>
    <tr><td>Pears</td><td><p>4</p></td><td>100 kg</td></tr>
  </tbody>
</table>`;
const TABLE_TEXT = ['Fruit | Boxes | Weight', 'Apples | 1 | 25 kg', 'Pears', '4', '100 kg'];

test('keeps the cells of a loaded table apart', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: TABLE, readonly: false, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await expect(editor.content.locator('p')).toHaveText(TABLE_TEXT);
  await expect(editor.content.locator('strong')).toHaveText('Apples');

  await handle.setInputs({ value: `<p>New</p>${TABLE}`, readonly: false, disabled: false });
  await expect(editor.content.locator('p')).toHaveText(['New', ...TABLE_TEXT]);
});

test('keeps the cells of a pasted table apart', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    { inputs: { value: '', readonly: false, disabled: false } }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.paste(TABLE);
  await expect(editor.content.locator('p')).toHaveText(TABLE_TEXT);
});

test('keeps spaces in a row when the value is loaded again', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['editor'] },
    {
      inputs: {
        value: '<p>a <strong>b</strong></p><pre><code>x  y</code></pre><p>one</p>',
        readonly: false,
        disabled: false,
      },
    }
  );
  const editor = new JigEditorHarness(page.locator('jig-editor'));
  await editor.expectReady();
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.type('  two   three');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type(' four ');
  const saved =
    '<p>a <strong>b</strong></p><pre><code>x  y</code></pre>' +
    '<p>one &nbsp;two &nbsp; three<br>&nbsp;four&nbsp;</p>';
  await expectValue(handle, saved);

  await handle.setInputs({ value: '', readonly: false, disabled: false });
  await expect(editor.content).toHaveText('');
  await handle.setInputs({ value: saved, readonly: false, disabled: false });
  await expect(editor.content).toContainText('four');
  await editor.content.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.type('!');
  await expectValue(handle, saved.replace('four&nbsp;', 'four&nbsp;!'));
});

test('a tool has its label as name only, not as description too', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-editor label="Notes" [tools]="['bold']" />`,
    imports: ['editor'],
  });
  const bold = new JigEditorHarness(page.locator('jig-editor')).tool('Bold');
  await expect(bold).toHaveAccessibleName('Bold');
  await expect(bold).toHaveAccessibleDescription('');
  await bold.hover();
  await expect(page.getByRole('tooltip')).toHaveText('Bold');
  await expect(bold).toHaveAccessibleDescription('');
});
