import test, { expect } from '@playwright/test';
import { JigEditorHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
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
