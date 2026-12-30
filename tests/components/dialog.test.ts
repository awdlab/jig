import test, { expect } from '../helper/test';

import { JigDialogHarness } from '@awdlab/jig-playwright';

import { evalValue, expectOutput, loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

const MODAL_TEMPLATE = `
  <jig-dialog
    [title]="inputs().title"
    [open]="inputs().open"
    [modal]="true"
    [closeBy]="inputs().closeBy"
    (openChange)="output('open', $event)"
    (closed)="output('closed', true)"
    [size]="{ width: '400px', maxWidth: '90vw' }"
  >
    Content
    <button id="dialog-btn">Focus me</button>
  </jig-dialog>
`;

function loadModal(page: import('@playwright/test').Page, closeBy = 'any', open = false) {
  return loadComponent(
    page,
    { template: MODAL_TEMPLATE, imports: ['dialog'] },
    {
      inputs: { title: 'My Dialog', open, closeBy },
    }
  );
}

test('opens/closes via the open model and labels itself from the title', async ({ page }) => {
  const handle = await loadModal(page, 'any', false);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));

  await dialog.expectOpened(false);

  await handle.setInputs({ title: 'My Dialog', open: true, closeBy: 'any' });
  await dialog.expectOpened();
  await dialog.expectModal();
  await expect(dialog.title).toHaveText('My Dialog');

  const labelId = await dialog.wrapper.getAttribute('aria-labelledby');
  expect(labelId).toBeTruthy();
  await expect(page.locator(`#${labelId}`)).toHaveText('My Dialog');

  await handle.setInputs({ title: 'My Dialog', open: false, closeBy: 'any' });
  await dialog.expectOpened(false);
});

test('survives a reopen that happens before the deferred close lands', async ({ page }) => {
  const handle = await loadModal(page, 'any', true);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  await handle.setInputs({ title: 'My Dialog', open: false, closeBy: 'any' });
  await handle.setInputs({ title: 'My Dialog', open: true, closeBy: 'any' });

  // Give the rAF-deferred close a chance to clobber the reopen.
  await page.evaluate(
    () =>
      new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
  await dialog.expectOpened();
});

test('a modal dialog traps focus inside itself when opened', async ({ page }) => {
  const handle = await loadModal(page, 'any', false);
  await handle.setInputs({ title: 'My Dialog', open: true, closeBy: 'any' });

  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();
  await expect
    .poll(() => dialog.wrapper.evaluate(el => el.contains(document.activeElement)))
    .toBe(true);
});

test('a modal dialog leaves initial focus to a projected autofocus element unless autofocus is set', async ({
  page,
}) => {
  const template = (attribute: string) => `
    <jig-dialog title="Rename" [modal]="true" [open]="true" ${attribute}>
      <input id="first" />
      <input id="target" autofocus />
    </jig-dialog>
  `;
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));

  await loadComponent(page, { template: template(''), imports: ['dialog'] });
  await dialog.expectOpened();
  await expect(dialog.wrapper).toHaveJSProperty('autofocus', false);
  await expect(page.locator('#target')).toBeFocused();

  // Chromium ignores `autofocus` on a modal `<dialog>`, so only the attribute is portable.
  await loadComponent(page, { template: template('autofocus'), imports: ['dialog'] });
  await dialog.expectOpened();
  await expect(dialog.wrapper).toHaveJSProperty('autofocus', true);
});

test('closeBy any closes on Escape, closeBy none ignores it', async ({ page, browserName }) => {
  // `closeBy` maps to the native `<dialog closedby>` attribute, which gates Escape
  // (and light-dismiss). The WebKit build Playwright bundles predates `closedby`
  // support (landed in Safari 18.2 / STP 242), so `closeBy: 'none'` cannot block
  // the native Escape close there. Browser-support gap, not a control bug.
  test.skip(browserName === 'webkit', '<dialog closedby> unsupported in this WebKit build');
  const handle = await loadModal(page, 'any', true);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));

  await dialog.pressEscape();
  await dialog.expectOpened(false);
  await expectOutput(handle, 'open', [false]);

  await loadModal(page, 'none', true);
  await dialog.pressEscape();
  await dialog.expectOpened();
});

for (const modal of [true, false]) {
  test(`a cancelled file picker keeps a ${modal ? 'modal' : 'non-modal'} dialog open`, async ({
    page,
  }) => {
    const handle = await loadComponent(
      page,
      {
        template: `
          <jig-dialog title="Upload" [open]="true" [modal]="inputs().modal" (openChange)="output('open', $event)">
            <input type="file" />
          </jig-dialog>
        `,
        imports: ['dialog'],
      },
      { inputs: { modal } }
    );
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));
    await expect(dialog.wrapper).toBeVisible();

    // Playwright cannot cancel a native file chooser, so send the bubbling event it fires.
    await dialog.wrapper.locator('input').dispatchEvent('cancel', { bubbles: true });
    await nextFrames(page);

    await expect(dialog.wrapper).toBeVisible();
    expect((await handle.getOutputLog())['open']).toBeUndefined();
  });
}

for (const [closeBy, reachable] of [
  ['none', true],
  ['any', false],
] as const) {
  test(`closeBy ${closeBy}: Tab ${reachable ? 'reaches' : 'skips'} the close button`, async ({
    page,
    browserName,
  }) => {
    await loadModal(page, closeBy, true);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));
    await dialog.expectOpened();
    await page.locator('#dialog-btn').focus();

    // WebKit only tabs to buttons with Alt held.
    const tab = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
    await page.keyboard.press(tab);

    if (!reachable) {
      await expect(dialog.closeButton).not.toBeFocused();
      return;
    }
    await expect(dialog.closeButton).toBeFocused();
    await page.keyboard.press('Enter');
    await dialog.expectOpened(false);
  });
}

test('closeBy any closes on a backdrop click', async ({ page }) => {
  const handle = await loadModal(page, 'any', true);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  // The centered modal box does not cover the top-left corner; a click there
  // lands on the ::backdrop (event target is the <dialog>) → light dismiss.
  await page.mouse.click(3, 3);
  await dialog.expectOpened(false);
  await expectOutput(handle, 'open', [false]);
});

test('non-modal (popover) dialog opens and closes via the open model', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-dialog
          [title]="inputs().title"
          [open]="inputs().open"
          [modal]="false"
          (openChange)="output('open', $event)"
        >
          Content
        </jig-dialog>
      `,
      imports: ['dialog'],
    },
    { inputs: { title: 'Popover Dialog', open: false } }
  );

  // Popover mode leaves the native `open` flag unset, so visibility is the signal.
  const { wrapper } = new JigDialogHarness(page.locator('jig-dialog'));
  await expect(wrapper).toBeHidden();

  await handle.setInputs({ title: 'Popover Dialog', open: true });
  await expect(wrapper).toBeVisible();

  await handle.setInputs({ title: 'Popover Dialog', open: false });
  await expect(wrapper).toBeHidden();
});

test('footer buttons emit buttonClicked and the dialog emits closed', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-dialog
          [title]="inputs().title"
          [open]="inputs().open"
          [modal]="true"
          [footerButtons]="inputs().buttons"
          (buttonClicked)="output('button', $event)"
          (openChange)="output('open', $event)"
          (closed)="output('closed', true)"
        >
          Content
        </jig-dialog>
      `,
      imports: ['dialog'],
    },
    {
      inputs: {
        title: 'Buttons',
        open: true,
        buttons: [
          { label: 'Cancel', kind: 'secondary', value: 'cancel' },
          { label: 'Confirm', kind: 'primary', value: 'confirm' },
        ],
      },
    }
  );

  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();
  await dialog.footerButtons.filter({ hasText: 'Confirm' }).click();

  await expectOutput(handle, 'button', ['confirm']);
});

test('lazy content stays unrendered until the dialog is opened for the first time', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <ng-template #lazyTpl><p id="lazy-body">Lazy body</p></ng-template>
        <jig-dialog title="Lazy" [open]="inputs().open" [modal]="true" [content]="lazyTpl" [lazy]="true" />
      `,
      imports: ['dialog'],
    },
    { inputs: { open: false } }
  );

  await expect(page.locator('#lazy-body')).not.toBeAttached();

  await handle.setInputs({ open: true });
  await expect(page.locator('#lazy-body')).toBeVisible();
});

test('keeps lazy uncached content mounted until the close animation finishes', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <ng-template #lazyTpl><p id="lazy-body">Lazy body</p></ng-template>
        <jig-dialog
          title="Lazy"
          [open]="inputs().open"
          [modal]="true"
          [content]="lazyTpl"
          [lazy]="true"
          [cache]="false"
        />
      `,
      imports: ['dialog'],
    },
    { inputs: { open: true } }
  );

  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  const body = page.locator('#lazy-body');
  await expect(body).toBeVisible();

  // A long-running animation on the dialog element stands in for the theme's exit transition.
  await dialog.wrapper.evaluate(el => {
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000 });
  });

  await handle.setInputs({ open: false });
  await page.waitForTimeout(300);
  await expect(body).toBeAttached();

  // Once it finishes, the uncached content is torn down again.
  await expect(body).not.toBeAttached({ timeout: 3000 });
});

test('accessibility (axe)', async ({ page }) => {
  await loadModal(page, 'any', true);
  await new JigDialogHarness(page.locator('jig-dialog')).expectOpened();
  await expectNoA11yViolations(page);
});

const CHROMELESS_TEMPLATE = `
  <jig-dialog
    [open]="inputs().open"
    [modal]="true"
    [closeButton]="inputs().closeButton"
    [label]="inputs().label"
  >
    <p id="chromeless-body">Body</p>
  </jig-dialog>
`;

test('drops header, footer and close button when nothing fills them', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: CHROMELESS_TEMPLATE, imports: ['dialog'] },
    { inputs: { open: true, closeButton: false, label: 'Palette' } }
  );

  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();
  await expect(dialog.header).toHaveCount(0);
  await expect(dialog.footer).toHaveCount(0);
  await expect(dialog.wrapper.locator('button')).toHaveCount(0);
  await expect(dialog.wrapper).toHaveAttribute('aria-label', 'Palette');
  expect(await dialog.wrapper.getAttribute('aria-labelledby')).toBeNull();

  await handle.setInputs({ open: true, closeButton: true, label: 'Palette' });
  await expect(dialog.header).toHaveCount(1);
  await expect(dialog.closeButton).toHaveCount(1);
  await expect(dialog.footer).toHaveCount(0);
});

test('a titled dialog still renders its header, and keeps no dangling labelledby without one', async ({
  page,
}) => {
  const handle = await loadModal(page, 'any', true);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));

  const labelId = await dialog.wrapper.getAttribute('aria-labelledby');
  expect(labelId).toBeTruthy();
  await expect(page.locator(`#${labelId}`)).toHaveText('My Dialog');

  await handle.setInputs({ title: null, open: true, closeBy: 'any' });
  expect(await dialog.wrapper.getAttribute('aria-labelledby')).toBeNull();
  await expect(dialog.header).toHaveCount(1);
});

test('visual', async ({ page }, testInfo) => {
  await loadModal(page, 'any', true);
  await new JigDialogHarness(page.locator('jig-dialog')).expectOpened();

  await expectScreenshot(page, testInfo, 'modal');
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadModal(page, 'any', true);
  await new JigDialogHarness(page.locator('jig-dialog')).expectOpened();
  await expectScreenshot(page, testInfo);
});

test('size sets width and height with the footer at the bottom, and fullscreen ignores both', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-dialog
          title="Sized"
          [open]="true"
          [modal]="true"
          [fullscreen]="inputs().fullscreen"
          [size]="{ width: '400px', height: '500px' }"
          [footerButtons]="[{ label: 'OK', kind: 'primary', value: true }]"
        >
          Text
        </jig-dialog>
      `,
      imports: ['dialog'],
    },
    { inputs: { fullscreen: false } }
  );
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();
  await expect(dialog.wrapper).toHaveCSS('width', '400px');
  await expect(dialog.wrapper).toHaveCSS('height', '500px');
  const gapBelowFooter = await dialog.footer.evaluate((el: HTMLElement) => {
    const wrapper = el.closest('dialog')!;
    const padding = parseFloat(getComputedStyle(wrapper).paddingBottom);
    return wrapper.clientHeight - padding - (el.offsetTop + el.offsetHeight);
  });
  expect(Math.abs(gapBelowFooter)).toBeLessThanOrEqual(1);

  await handle.setInputs({ fullscreen: true });
  await dialog.expectFullscreen();
  await expectFillsViewport(dialog);

  await handle.setInputs({ fullscreen: false });
  await expect(dialog.wrapper).toHaveCSS('height', '500px');
});

const LONG_CONTENT = `<div>${'<p>Fruit</p>'.repeat(60)}</div>`;

for (const [name, content] of [
  ['projected', LONG_CONTENT],
  ['template', `<ng-template #content>${LONG_CONTENT}</ng-template>`],
] as const) {
  test(`long ${name} content scrolls between a fixed header and footer`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          <jig-dialog
            title="Fruit"
            [open]="true"
            [modal]="true"
            [footerButtons]="[{ label: 'OK', kind: 'primary', value: true }]"
          >${content}</jig-dialog>
        `,
        imports: ['dialog'],
      },
      { inputs: {} }
    );
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));
    await dialog.expectOpened();

    await dialog.content.evaluate(el => el.scrollTo(0, el.scrollHeight));
    expect(await dialog.content.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await expect(dialog.header).toBeInViewport({ ratio: 1 });
    await expect(dialog.footer).toBeInViewport({ ratio: 1 });
  });
}

const PHONE = { width: 375, height: 667 };

const FULLSCREEN_TEMPLATE = `
  <jig-dialog
    title="Fullscreen"
    [open]="inputs().open"
    [modal]="inputs().modal"
    [fullscreen]="inputs().fullscreen"
    [movable]="true"
    [resizable]="true"
    [size]="{ width: '400px', maxWidth: '90vw' }"
    [footerButtons]="[{ label: 'Understood', kind: 'primary', value: 'ok' }]"
  >
    Content
  </jig-dialog>
`;

function loadFullscreen(
  page: import('@playwright/test').Page,
  fullscreen: boolean | 'auto',
  modal = true
) {
  return loadComponent(
    page,
    { template: FULLSCREEN_TEMPLATE, imports: ['dialog'] },
    { inputs: { open: true, fullscreen, modal } }
  );
}

async function expectFillsViewport(dialog: JigDialogHarness) {
  const box = (await dialog.wrapper.boundingBox())!;
  const viewport = dialog.page.viewportSize()!;
  expect(box.x).toBe(0);
  expect(box.width).toBe(viewport.width);
  expect(Math.round(box.height)).toBe(viewport.height);
}

test.describe('fullscreen', () => {
  test('auto on a phone', async ({ page }, testInfo) => {
    await page.setViewportSize(PHONE);
    await loadFullscreen(page, 'auto', false);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));

    await dialog.expectOpened();
    await dialog.expectFullscreen();
    await dialog.expectModal();
    await expectFillsViewport(dialog);
    await expectScreenshot(page, testInfo);
  });

  test('auto stays floating on desktop', async ({ page }) => {
    await loadFullscreen(page, 'auto', false);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));

    await expect(dialog.wrapper).toBeVisible();
    await dialog.expectFullscreen(false);
    await dialog.expectModal(false);
  });

  test('true on desktop', async ({ page }, testInfo) => {
    await loadFullscreen(page, true);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));

    await dialog.expectOpened();
    await dialog.expectFullscreen();
    await expectFillsViewport(dialog);
    await expectScreenshot(page, testInfo);
  });

  test('false on a phone', async ({ page }, testInfo) => {
    await page.setViewportSize(PHONE);
    await loadFullscreen(page, false);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));

    await dialog.expectOpened();
    await dialog.expectFullscreen(false);
    await expectScreenshot(page, testInfo);
  });

  test('takes the bare attribute as true and "false" as false', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          <jig-dialog id="on" title="On" [modal]="true" fullscreen>Content</jig-dialog>
          <jig-dialog id="off" title="Off" [open]="false" fullscreen="false">Content</jig-dialog>
        `,
        imports: ['dialog'],
      },
      { inputs: {} }
    );

    await new JigDialogHarness(page.locator('jig-dialog#on')).expectFullscreen();
    await new JigDialogHarness(page.locator('jig-dialog#off')).expectFullscreen(false);
  });

  test('cannot be dragged, and leaving it drops an earlier move', async ({ page }) => {
    const handle = await loadFullscreen(page, false);
    const dialog = new JigDialogHarness(page.locator('jig-dialog'));
    await dialog.expectOpened();
    const centered = (await dialog.wrapper.boundingBox())!;

    const header = (await dialog.header.boundingBox())!;
    await page.mouse.move(header.x + 20, header.y + 10);
    await page.mouse.down();
    await page.mouse.move(header.x + 120, header.y + 110, { steps: 5 });
    await page.mouse.up();
    expect((await dialog.wrapper.boundingBox())!.x).not.toBe(centered.x);

    await handle.setInputs({ open: true, fullscreen: true, modal: true });
    await dialog.expectFullscreen();
    await page.mouse.move(header.x + 20, header.y + 10);
    await page.mouse.down();
    await page.mouse.move(header.x + 120, header.y + 110, { steps: 5 });
    await page.mouse.up();
    await expectFillsViewport(dialog);

    await handle.setInputs({ open: true, fullscreen: false, modal: true });
    await dialog.expectFullscreen(false);
    await expect.poll(async () => (await dialog.wrapper.boundingBox())!.x).toBe(centered.x);
    await expect(dialog.wrapper).not.toHaveAttribute('style', /left/);
  });
});

test('a dragged modal dialog follows the pointer and stays open', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-dialog
          title="Movable"
          [open]="inputs().open"
          [modal]="true"
          [movable]="true"
          (openChange)="output('open', $event)"
        >
          Content
        </jig-dialog>
      `,
      imports: ['dialog'],
    },
    { inputs: { open: true } }
  );
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();
  const before = (await dialog.wrapper.boundingBox())!;

  const header = (await dialog.header.boundingBox())!;
  await page.mouse.move(header.x + 20, header.y + 10);
  await page.mouse.down();
  await page.mouse.move(header.x + 120, header.y + 110, { steps: 5 });
  await page.mouse.up();
  await nextFrames(page);

  const after = (await dialog.wrapper.boundingBox())!;
  // offsetLeft/offsetTop round the centered box's fractional position.
  expect(Math.abs(after.x - before.x - 100)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.y - before.y - 100)).toBeLessThanOrEqual(1);
  await dialog.expectOpened();
  expect((await handle.getOutputLog())['open']).toBeUndefined();
});

test('a press that starts inside and ends on the backdrop does not close', async ({ page }) => {
  const handle = await loadModal(page, 'any', true);
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  const content = (await dialog.wrapper.boundingBox())!;
  await page.mouse.move(content.x + content.width / 2, content.y + content.height / 2);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 5 });
  await page.mouse.up();
  await nextFrames(page);

  await dialog.expectOpened();
  expect((await handle.getOutputLog())['open']).toBeUndefined();
});

test('a resized dialog is clamped to the viewport, not the page content', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-dialog title="Resizable" [open]="inputs().open" [modal]="true" [resizable]="true">
          Content
        </jig-dialog>
      `,
      imports: ['dialog'],
    },
    { inputs: { open: true } }
  );
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  // A resize as the directive sees it: a press on the host, then a size change.
  await dialog.wrapper.evaluate(el => {
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    el.style.height = '2000px';
  });
  await nextFrames(page);

  const viewport = page.viewportSize()!;
  await expect
    .poll(async () => {
      const box = (await dialog.wrapper.boundingBox())!;
      return Math.round(box.y + box.height);
    })
    .toBe(viewport.height);
});

function nextFrames(page: import('@playwright/test').Page) {
  return page.evaluate(
    () =>
      new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
}

test('destroying an open dialog returns the focus to its opener', async ({ page }) => {
  for (const modal of [true, false]) {
    await test.step(modal ? 'modal' : 'non-modal', async () => {
      const handle = await loadComponent(
        page,
        {
          template: `
            <button>Opener</button>
            @if (inputs().visible) {
              <jig-dialog title="Edit" [modal]="${modal}"><input aria-label="Name" autofocus /></jig-dialog>
            }
          `,
          imports: ['dialog'],
        },
        { inputs: { visible: false } }
      );
      const opener = page.getByRole('button', { name: 'Opener' });
      await opener.focus();
      await handle.setInputs({ visible: true });
      await expect(page.getByLabel('Name')).toBeFocused();

      await handle.setInputs({ visible: false });
      await expect(page.locator('jig-dialog')).toHaveCount(0);
      await expect(opener).toBeFocused();
    });
  }
});

test('a question is an alertdialog with a description and a chosen first button', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: `
        @if (inputs().buttons) {
          <jig-dialog title="Discard changes?" modal role="alertdialog" describedBy="lost"
            [footerButtons]="inputs().buttons">
            <p id="lost">What you entered is not saved.</p>
          </jig-dialog>
        }
      `,
      imports: ['dialog'],
    },
    {
      inputs: {
        buttons: [
          { label: 'Discard', value: true },
          { label: 'Keep editing', value: false, autofocus: true },
        ],
      },
    }
  );
  const dialog = page.getByRole('alertdialog', { name: 'Discard changes?' });
  // The role is only on the native dialog, not on the host as well.
  await expect(dialog).toHaveCount(1);
  await expect(dialog).toHaveAccessibleDescription('What you entered is not saved.');
  await expect(page.getByRole('button', { name: 'Keep editing' })).toBeFocused();
  await expectNoA11yViolations(page);
});

test('keeps the title and buttons inside on a narrow screen with a large font size', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await loadComponent(
    page,
    {
      template: `<jig-dialog title="Benachrichtigungen" [open]="true" [modal]="true"
        [size]="{ width: '28rem', maxWidth: '92vw' }" [footerButtons]="inputs().buttons" />`,
      imports: ['dialog'],
    },
    {
      inputs: {
        buttons: [
          { value: 'cancel', label: 'Abbrechen', kind: 'text' },
          { value: 'ok', label: 'Einschalten' },
        ],
      },
    }
  );
  await page.addStyleTag({ content: 'html { font-size: 200% } button { font: inherit }' });
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  for (const part of [dialog.title, dialog.closeButton, ...(await dialog.footerButtons.all())]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

test('absolutely positioned content does not make the dialog itself scroll', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-dialog title="Terms" [open]="true" [modal]="true" [size]="{ maxHeight: '80dvh' }">
      <div style="height: 2000px">Long</div>
      <span style="position: absolute; width: 1px; height: 1px; overflow: hidden">Hidden</span>
    </jig-dialog>`,
    imports: ['dialog'],
  });
  const dialog = new JigDialogHarness(page.locator('jig-dialog'));
  await dialog.expectOpened();

  const overflow = await dialog.wrapper.evaluate(el => el.scrollHeight - el.clientHeight);
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe('beforeClose', () => {
  // Counts its calls in `data-asked`; answers with `data-answer`, or with the next `answer` event.
  const GUARD = evalValue(`() => {
    const host = document.querySelector('jig-dialog');
    host.dataset.asked = String(Number(host.dataset.asked ?? 0) + 1);
    if (host.dataset.answer) return host.dataset.answer === 'yes';
    return new Promise(resolve =>
      host.addEventListener('answer', e => resolve(e.detail), { once: true })
    );
  }`);

  async function loadGuarded(
    page: import('@playwright/test').Page,
    { modal = true, answer = '', extra = '' } = {}
  ) {
    const inputs = { open: true, guard: GUARD };
    const handle = await loadComponent(
      page,
      {
        template: `
          <button id="behind" style="position: fixed; left: 0; top: 0">Behind</button>
          <jig-dialog
            title="Edit entry"
            [modal]="${modal}"
            [fullscreen]="false"
            [open]="inputs().open"
            [beforeClose]="inputs().guard"
            (openChange)="output('open', $event)"
            data-answer="${answer}"
          >
            <input aria-label="Name" autofocus />
            ${extra}
          </jig-dialog>
        `,
        imports: ['dialog', 'popover'],
      },
      { inputs }
    );
    const host = page.locator('jig-dialog');
    const dialog = new JigDialogHarness(host);
    await expect(dialog.wrapper).toBeVisible();
    await expect(page.getByLabel('Name')).toBeFocused();
    return {
      dialog,
      handle,
      input: page.getByLabel('Name'),
      expectAsked: (times: number) => expect(host).toHaveAttribute('data-asked', String(times)),
      answer: (allowed: boolean) =>
        host.evaluate(
          (el, detail) => void el.dispatchEvent(new CustomEvent('answer', { detail })),
          allowed
        ),
      setOpen: (open: boolean) => handle.setInputs({ ...inputs, open }),
    };
  }

  for (const modal of [true, false]) {
    const kind = modal ? 'modal' : 'non-modal';

    const ways = {
      Escape: ({ page }: JigDialogHarness) => page.keyboard.press('Escape'),
      'the close button': (dialog: JigDialogHarness) => dialog.closeButton.click(),
      'a click outside': ({ page }: JigDialogHarness) => page.mouse.click(5, 5),
    };
    for (const [name, close] of Object.entries(ways)) {
      test(`${kind}: ${name} asks once per attempt`, async ({ page }) => {
        const { dialog, handle, input, expectAsked } = await loadGuarded(page, {
          modal,
          answer: 'no',
        });
        // Browsers force the second native Escape in a row through.
        for (const attempt of [1, 2, 3]) {
          await close(dialog);
          await nextFrames(page);
          await expectAsked(attempt);
          await expect(dialog.wrapper).toBeVisible();
        }
        // A click on the page behind a non-modal dialog moves the focus there, as it should.
        if (modal || name !== 'a click outside') {
          await expect(input).toBeFocused();
        }
        expect((await handle.getOutputLog())['open']).toBeUndefined();

        await dialog.locator.evaluate(el => (el.dataset['answer'] = 'yes'));
        await close(dialog);
        await expect(dialog.wrapper).toBeHidden();
        await expectAsked(4);
        await expectOutput(handle, 'open', [false]);
      });
    }

    test(`${kind}: waits for a promise and ignores further attempts`, async ({ page }) => {
      const { dialog, input, expectAsked, answer } = await loadGuarded(page, { modal });
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await dialog.closeButton.click();
      await nextFrames(page);
      await expectAsked(1);
      await expect(dialog.wrapper).toBeVisible();

      await answer(false);
      await nextFrames(page);
      await expect(dialog.wrapper).toBeVisible();
      await expect(input).toBeFocused();

      await page.keyboard.press('Escape');
      await expectAsked(2);
      await answer(true);
      await expect(dialog.wrapper).toBeHidden();
    });

    test(`${kind}: the app closes without asking, and a late answer is ignored`, async ({
      page,
    }) => {
      const { dialog, setOpen, answer } = await loadGuarded(page, { modal });
      await setOpen(false);
      await expect(dialog.wrapper).toBeHidden();
      await expect(dialog.locator).not.toHaveAttribute('data-asked');

      await setOpen(true);
      await expect(dialog.wrapper).toBeVisible();
      await dialog.closeButton.click();
      await setOpen(false);
      await expect(dialog.wrapper).toBeHidden();
      await setOpen(true);
      await expect(dialog.wrapper).toBeVisible();
      await answer(true);
      await nextFrames(page);
      await expect(dialog.wrapper).toBeVisible();
    });

    test(`${kind}: Escape closes a popover inside first`, async ({ page }) => {
      const { dialog, expectAsked } = await loadGuarded(page, {
        modal,
        extra: '<div id="inner" popover>Inner</div>',
      });
      const inner = page.locator('#inner');
      await inner.evaluate((el: HTMLElement) => el.showPopover());
      await page.keyboard.press('Escape');
      await expect(inner).toBeHidden();
      await expect(dialog.wrapper).toBeVisible();
      await expect(dialog.locator).not.toHaveAttribute('data-asked');

      await page.keyboard.press('Escape');
      await expectAsked(1);
    });

    test(`${kind}: a question on top is closed on its own`, async ({ page }) => {
      const { dialog, expectAsked } = await loadGuarded(page, { modal });
      await dialog.closeButton.click();
      await page.evaluate(() => {
        const question = document.createElement('dialog');
        question.id = 'question';
        question.innerHTML = '<button>Keep</button>';
        document.querySelector('jig-dialog')!.after(question);
        question.showModal();
      });
      const question = page.locator('#question');
      await question.locator('button').click();
      await page.keyboard.press('Escape');
      await expect(question).toBeHidden();
      await expect(dialog.wrapper).toBeVisible();
      await expectAsked(1);
      await question.evaluate(el => el.remove());
    });
  }
});
