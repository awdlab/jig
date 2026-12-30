import test, { expect, type Page } from '../helper/test';
import {
  JigDialogHarness,
  JigSnackbarHostHarness,
  JigToastHostHarness,
} from '@awdlab/jig-playwright';
import { loadComponent } from '../helper/load-component';

const options = { content: 'Saved', autoHide: false, closable: true };

const template = (trigger: string) => `
  <button id="opener">Opener</button>
  <${trigger} id="page-trigger" [options]="inputs().options" />
  @if (!inputs().destroyed) {
    <jig-dialog id="first" title="First" [modal]="true" [open]="inputs().first">
      <ng-template #content><${trigger} [options]="inputs().options" /></ng-template>
    </jig-dialog>
  }
  <jig-dialog id="second" title="Second" [modal]="true" [open]="inputs().second">
    <ng-template #content><${trigger} [options]="inputs().options" /></ng-template>
  </jig-dialog>
`;

async function setup(page: Page, kind: 'snackbar' | 'toast', search?: string) {
  const handle = await loadComponent(
    page,
    { template: template(`${kind}-trigger`), imports: [`${kind}Trigger`, 'dialog'] },
    { inputs: { options, first: false, second: false, destroyed: false } },
    { search }
  );
  const host =
    kind === 'snackbar' ? new JigSnackbarHostHarness(page) : new JigToastHostHarness(page);
  const items = host.locator.locator(`jig-${kind}`);
  return {
    items,
    host,
    first: new JigDialogHarness(page.locator('#first')),
    second: new JigDialogHarness(page.locator('#second')),
    set: (inputs: Record<string, unknown>) =>
      handle.setInputs({ options, first: false, second: false, destroyed: false, ...inputs }),
    showFrom: (selector: string) => page.locator(selector).getByTestId(`show-${kind}`).click(),
    closeButton: (index = 0) => items.nth(index).getByRole('button'),
  };
}

for (const kind of ['snackbar', 'toast'] as const) {
  test.describe(kind, () => {
    test('shown before the modal, it is usable in it and outlives it', async ({ page }) => {
      const { items, host, first, set, showFrom, closeButton } = await setup(page, kind);
      await showFrom('#page-trigger');
      await showFrom('#page-trigger');
      await expect(items).toHaveCount(2);
      await set({ first: true });
      await first.expectOpened();
      await expect(first.wrapper.locator(host.locator)).toBeVisible();

      await closeButton().click();
      await expect(items).toHaveCount(1);
      await first.expectOpened();
      await page.keyboard.press('F6');
      await expect(items).toBeFocused();

      await set({});
      await first.expectOpened(false);
      await expect(page.locator('dialog').locator(host.locator)).toHaveCount(0);
      await closeButton().click();
      await expect(items).toHaveCount(0);
    });

    test('shown in the modal, it is usable and outlives the modal', async ({ page }) => {
      const { items, first, set, showFrom, closeButton } = await setup(page, kind);
      await set({ first: true });
      await first.expectOpened();
      await showFrom('#first');
      await showFrom('#first');
      await expect(items).toHaveCount(2);

      await closeButton().click();
      await expect(items).toHaveCount(1);
      await first.expectOpened();

      // The backdrop still closes the dialog.
      await page.mouse.click(5, 300);
      await first.expectOpened(false);
      await expect(items).toBeVisible();
      await closeButton().click();
      await expect(items).toHaveCount(0);
    });

    test('Escape closes the focused notification first, then the modal', async ({ page }) => {
      const { items, first, set, showFrom } = await setup(page, kind);
      await set({ first: true });
      await first.expectOpened();
      await showFrom('#first');
      await expect(items).toBeVisible();

      await page.keyboard.press('F6');
      await expect(items).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(items).toHaveCount(0);
      await first.expectOpened();

      await page.keyboard.press('Escape');
      await first.expectOpened(false);
    });

    test('it survives a modal that is destroyed while open', async ({ page }) => {
      const { items, first, set, showFrom, closeButton } = await setup(page, kind);
      await set({ first: true });
      await first.expectOpened();
      await showFrom('#first');
      await expect(items).toBeVisible();

      await set({ destroyed: true });
      await expect(first.locator).toHaveCount(0);
      await expect(items).toBeVisible();
      await closeButton().click();
      await expect(items).toHaveCount(0);
    });
  });
}

for (const [lower, upper] of [
  ['first', 'second'],
  ['second', 'first'],
] as const) {
  test(`stacked modals: ${upper} on top of ${lower}`, async ({ page }) => {
    const { items, host, set, showFrom, closeButton, ...dialogs } = await setup(page, 'snackbar');
    await set({ [lower]: true });
    await dialogs[lower].expectOpened();
    await set({ first: true, second: true });
    await dialogs[upper].expectOpened();
    await showFrom(`#${upper}`);
    await showFrom(`#${upper}`);
    await showFrom(`#${upper}`);
    await expect(dialogs[upper].wrapper.locator(host.locator)).toBeVisible();
    await closeButton().click();
    await expect(items).toHaveCount(2);

    await set({ [lower]: true });
    await dialogs[upper].expectOpened(false);
    await expect(dialogs[lower].wrapper.locator(host.locator)).toBeVisible();
    await closeButton().click();
    await expect(items).toHaveCount(1);
    await dialogs[lower].expectOpened();

    await set({});
    await dialogs[lower].expectOpened(false);
    await closeButton().click();
    await expect(items).toHaveCount(0);
  });
}

test('a snackbar moves on to each modal that opens on top', async ({ page }) => {
  const { items, host, first, second, set, showFrom, closeButton } = await setup(page, 'snackbar');
  await showFrom('#page-trigger');
  await set({ second: true });
  await second.expectOpened();
  await expect(second.wrapper.locator(host.locator)).toBeVisible();
  await set({ first: true, second: true });
  await first.expectOpened();
  await expect(first.wrapper.locator(host.locator)).toBeVisible();

  await set({ second: true });
  await first.expectOpened(false);
  await expect(second.wrapper.locator(host.locator)).toBeVisible();
  await closeButton().click();
  await expect(items).toHaveCount(0);
  await second.expectOpened();
});

test('a native modal dialog works too', async ({ page }) => {
  const { items, closeButton } = await setup(page, 'snackbar');
  await page.evaluate(() => {
    const dialog = document.createElement('dialog');
    dialog.id = 'native';
    document.body.append(dialog);
    dialog.showModal();
    // The trigger is inert now, but a script can still click it.
    document.querySelector<HTMLElement>('#page-trigger button')!.click();
  });
  await expect(page.locator('#native jig-snackbar')).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLDialogElement>('#native')!.close());
  await expect(page.locator('#native jig-snackbar')).toHaveCount(0);
  await closeButton().click();
  await expect(items).toHaveCount(0);
});

test('focus on a snackbar button when the modal closes', async ({ page, browserName }) => {
  const { first, set, showFrom, closeButton } = await setup(page, 'snackbar');
  const closeWithFocusOnButton = async () => {
    await set({ first: true });
    await first.expectOpened();
    await showFrom('#first');
    await expect(page.locator('dialog jig-snackbar-host')).toHaveCount(1);
    await closeButton().focus();
    await expect(closeButton()).toBeFocused();
    await set({});
    await first.expectOpened(false);
    await expect(page.locator('dialog jig-snackbar-host')).toHaveCount(0);
  };

  // Chromium itself moves the focus to the body then.
  if (browserName !== 'chromium') {
    await test.step('stays there if nothing had the focus before the modal', async () => {
      await closeWithFocusOnButton();
      await expect(closeButton()).toBeFocused();
    });
  }

  await test.step('returns to the element focused before the modal', async () => {
    await page.locator('#opener').focus();
    await closeWithFocusOnButton();
    await expect(page.locator('#opener')).toBeFocused();
  });
});

test('with animations: the region leaves a closing modal and closes itself', async ({ page }) => {
  const { items, host, first, set, showFrom, closeButton } = await setup(
    page,
    'snackbar',
    '?animations'
  );

  await set({ first: true });
  await first.expectOpened();
  await showFrom('#first');
  await expect(items).toBeVisible();
  await set({});
  await expect(page.locator('dialog jig-snackbar-host')).toHaveCount(0);
  await expect(items).toBeVisible();
  await first.expectOpened(false);

  await test.step('also when the last snackbar leaves together with the modal', async () => {
    await set({ first: true });
    await first.expectOpened();
    await showFrom('#first');
    await expect(items).toHaveCount(2);
    await closeButton().click();
    await expect(items).toHaveCount(1);
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('jig-snackbar button')!.click();
      document.querySelector<HTMLDialogElement>('#first dialog')!.close();
    });
    await expect(items).toHaveCount(0);
    await expect(host.locator).toBeHidden();
    await expect(page.locator('dialog jig-snackbar-host')).toHaveCount(0);
  });
});

test('the progress bar keeps its position when the snackbar moves into a modal', async ({
  page,
}) => {
  const { items, first, set, showFrom } = await setup(page, 'snackbar');
  // The wrapper disables animations; give the bar its real duration back.
  await page.addStyleTag({
    content: `jig-snackbar [data-jig-motion='exact'] { animation-duration: 60s !important; }`,
  });
  const timed = { content: 'Saved', autoHide: 60_000 };
  await set({ options: timed });
  await showFrom('#page-trigger');
  const bar = items.first().locator('[data-jig-motion="exact"]');
  const time = () => bar.evaluate(el => Number(el.getAnimations()[0]?.currentTime ?? 0));
  await expect.poll(time).toBeGreaterThan(3000);

  await set({ options: timed, first: true });
  await first.expectOpened();
  await showFrom('#first');
  await expect(page.locator('dialog jig-snackbar')).toHaveCount(2);
  await expect.poll(time, { timeout: 1000 }).toBeGreaterThan(3000);
});
