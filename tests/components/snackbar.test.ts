import test, { expect, type Locator } from '@playwright/test';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import {
  JigDialogHarness,
  JigSnackbarHarness,
  JigSnackbarHostHarness,
} from '@awdlab/jig-playwright';
import { expectScreenshot } from '../helper/screenshot';
import { expectNoA11yViolations } from '../helper/axe';

test('features', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-snackbar
        class="page-center"
        [header]="inputs().header"
        [content]="inputs().content"
        [icon]="inputs().icon"
        [closable]="inputs().closable"
        [autoHide]="false"
        (closed)="output('closed', $event)"
      />
    `,
      imports: ['snackbar'],
    },
    {
      inputs: {
        header: 'Notification',
        content: 'This is a basic snackbar message.',
        icon: undefined,
        closable: false,
      },
    }
  );

  const snackbar = new JigSnackbarHarness(page.locator('jig-snackbar'));

  await test.step('default', async () => {
    await snackbar.expectHeader('Notification');
    await snackbar.expectContent('This is a basic snackbar message.');
    await snackbar.expectIcon(false);
    await snackbar.expectClosable(false);
    await expectScreenshot(page, testInfo, 'default');
  });

  await test.step('with icon', async () => {
    await handle.setInputs({
      header: 'Notification',
      content: 'This is a basic snackbar message.',
      icon: {
        body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0-8 0M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>',
        width: 24,
        height: 24,
      },
      closable: false,
    });
    await snackbar.expectIcon(true);
    await expectScreenshot(page, testInfo, 'with-icon');
  });

  await test.step('closable', async () => {
    await handle.setInputs({
      header: 'Notification',
      content: 'This is a basic snackbar message.',
      icon: undefined,
      closable: true,
    });
    await snackbar.expectClosable(true);
    await expectScreenshot(page, testInfo, 'closable');

    await snackbar.close();
    // closed is an `output<void>`, so each emission logs `undefined` — assert it fired once.
    expect((await handle.getOutputLog())['closed']).toHaveLength(1);
  });
});

test('colors', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    {
      template: `
      <div class="page-center">
        <div class="flex gap-2 flex-col">
          @for (color of inputs().colors; track $index) {
            <jig-snackbar
              [color]="color"
              [header]="color ?? 'default'"
              [content]="'Snackbar message'"
              [autoHide]="false"
            />
          }
        </div>
      </div>
    `,
      imports: ['snackbar'],
    },
    {
      inputs: {
        colors: [
          'surface',
          'primary',
          'secondary',
          'accent',
          'success',
          'warning',
          'error',
          'info',
        ],
      },
    }
  );

  await expectScreenshot(page, testInfo, 'colors');
});

test('actions', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-snackbar
        class="page-center"
        [color]="'success'"
        [icon]="{ body: '<path fill=\\'none\\' stroke=\\'currentColor\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\' stroke-width=\\'2\\' d=\\'M5 12l5 5L20 7\\'/>', width: 24, height: 24 }"
        [header]="'Deal added'"
        [content]="'Deal successfully added'"
        [autoHide]="false"
        [closable]="true"
        [actions]="[{ label: 'UNDO', value: 'undo', color: 'success', kind: 'text' }]"
        (closed)="output('closed', $event)"
      />
    `,
      imports: ['snackbar'],
    },
    { inputs: {} }
  );

  await expect(page.getByRole('button', { name: 'UNDO' })).toBeVisible();
  await expectScreenshot(page, testInfo, 'actions');

  await page.getByRole('button', { name: 'UNDO' }).click();
  // Action click always dismisses the snackbar.
  expect((await handle.getOutputLog())['closed']).toHaveLength(1);
});

test('text and link actions are readable on the dark surface', async ({ page }) => {
  const colors = [undefined, 'surface', 'primary', 'accent', 'success', 'error'];
  await loadComponent(
    page,
    {
      template: `
      @for (kind of ['text', 'link']; track kind) {
        <jig-snackbar [header]="kind" [actions]="inputs()[kind]" [autoHide]="false" />
      }
    `,
      imports: ['snackbar'],
    },
    {
      inputs: Object.fromEntries(
        ['text', 'link'].map(kind => [
          kind,
          colors.map(color => ({ label: color ?? 'default', value: color, kind, color })),
        ])
      ),
    }
  );
  await expect(page.getByRole('button')).toHaveCount(2 * colors.length);

  for (const dark of [false, true]) {
    await test.step(dark ? 'dark' : 'light', async () => {
      await page.evaluate(d => document.documentElement.classList.toggle('dark', d), dark);
      await expectNoA11yViolations(page, { include: 'jig-snackbar' });
    });
  }
});

test('the focus ring of the buttons stands out from the dark surface', async ({ page }) => {
  const kinds = ['primary', 'secondary', 'text', 'link'];
  await loadComponent(
    page,
    {
      template: `<jig-snackbar header="Saved" [actions]="inputs().actions" [closable]="true" [autoHide]="false" />`,
      imports: ['snackbar'],
    },
    { inputs: { actions: kinds.map(kind => ({ label: kind, value: kind, kind })) } }
  );
  const buttons = page.locator('jig-snackbar').getByRole('button');
  await expect(buttons).toHaveCount(kinds.length + 1);

  /** WCAG contrast between the ring, blended over the snackbar, and the snackbar itself. */
  const ringContrast = (button: Locator) =>
    button.evaluate(el => {
      const surface = getComputedStyle(el.closest('jig-snackbar')!).backgroundColor;
      const context = document.createElement('canvas').getContext('2d')!;
      const luminance = (...layers: string[]) => {
        for (const layer of layers) {
          context.fillStyle = layer;
          context.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data]
          .map(channel => channel / 255)
          .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const [low, high] = [
        luminance(surface),
        luminance(surface, getComputedStyle(el).outlineColor),
      ].sort((a, b) => a - b);
      return (high! + 0.05) / (low! + 0.05);
    });

  for (const dark of [false, true]) {
    await test.step(dark ? 'dark' : 'light', async () => {
      await page.evaluate(d => document.documentElement.classList.toggle('dark', d), dark);
      for (const button of await buttons.all()) {
        // A key press first, so that the scripted focus counts as keyboard focus.
        await page.keyboard.press('Shift');
        await button.focus();
        await expect(button).toHaveCSS('outline-style', 'solid');
        expect(await ringContrast(button)).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

test('progress bar', async ({ page }) => {
  // Note: the test harness runs with `disableAnimations: true`, which injects
  // `animation-duration: 0s !important`. Combined with the progress bar's
  // `animation-fill-mode: forwards`, that snaps the depleting bar to its empty
  // end-state (scaleX(0)) — so a screenshot is meaningless here. We instead
  // assert the bar is present and correctly styled/wired via computed styles.
  const setup = async (showProgress: boolean, autoHide: number | false) =>
    loadComponent(
      page,
      {
        template: `
        <jig-snackbar
          class="page-center"
          [header]="'Notification'"
          [content]="'Auto-hiding message'"
          [autoHide]="inputs().autoHide"
          [showProgress]="inputs().showProgress"
        />
      `,
        imports: ['snackbar'],
      },
      { inputs: { showProgress, autoHide } }
    );

  const bar = page.locator('jig-snackbar >> css=[class*="progress-bar"]');

  await test.step('renders and is styled when auto-hiding', async () => {
    const handle = await setup(true, 100000);
    await expect(bar).toHaveCount(1);
    const styles = await bar.evaluate(el => {
      const cs = getComputedStyle(el);
      return {
        position: cs.position,
        height: cs.height,
        animationName: cs.animationName,
        // Duration is forced to 0s by the harness; assert the app set it inline instead.
        inlineDuration: (el as HTMLElement).style.animationDuration,
        backgroundColor: cs.backgroundColor,
      };
    });
    expect(styles.position).toBe('absolute');
    expect(styles.height).toBe('3px');
    expect(styles.animationName).toBe('jig-snackbar-progress-bar');
    expect(styles.inlineDuration).toBe('100000ms');
    // Background must resolve to a visible (non-transparent) colour.
    expect(styles.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(styles.backgroundColor).not.toBe('transparent');
  });

  await test.step('pauses on hover and resumes on leave when pauseOnHover is set', async () => {
    await setup(true, 100000);
    const snackbar = page.locator('jig-snackbar');
    const playState = () => bar.evaluate(el => (el as HTMLElement).style.animationPlayState);

    // Running by default while the auto-hide timer is active.
    expect(await playState()).toBe('running');

    // Hovering freezes the progress bar (and the underlying auto-hide timer).
    // Park the pointer away first so hover() always crosses the boundary and fires mouseenter.
    await page.mouse.move(0, 0);
    await snackbar.hover();
    await expect.poll(playState).toBe('paused');

    // Moving the pointer away resumes it.
    await page.mouse.move(0, 0);
    await expect.poll(playState).toBe('running');
  });

  await test.step('is absent when auto-hide is disabled', async () => {
    // loadComponent re-navigates the page, so each setup() starts fresh.
    await setup(true, false);
    await expect(bar).toHaveCount(0);
  });

  await test.step('is absent when showProgress is false', async () => {
    await setup(false, 100000);
    await expect(bar).toHaveCount(0);
  });
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-snackbar
        class="page-center"
        [header]="'Notification'"
        [content]="'This is a basic snackbar message.'"
        [closable]="true"
        [autoHide]="false"
      />
    `,
      imports: ['snackbar'],
    },
    { inputs: {} }
  );

  const snackbar = new JigSnackbarHarness(page.locator('jig-snackbar'));
  await snackbar.expectClosable(true);

  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `
      <jig-snackbar
        class="page-center"
        [header]="inputs().header"
        [content]="inputs().content"
        [icon]="inputs().icon"
        [closable]="inputs().closable"
        [autoHide]="false"
        (closed)="output('closed', $event)"
      />
    `,
      imports: ['snackbar'],
    },
    {
      inputs: {
        header: 'Notification',
        content: 'This is a basic snackbar message.',
        icon: undefined,
        closable: false,
      },
    }
  );
  await expectScreenshot(page, testInfo);
});

test('snackbars stay usable while modal dialogs open and close', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <snackbar-trigger [options]="inputs().options" />
      @if (inputs().outer) {
        <jig-dialog id="outer" title="Outer" [modal]="true" [open]="true">
          <ng-template #content><snackbar-trigger [options]="inputs().options" /></ng-template>
        </jig-dialog>
      }
      <jig-dialog id="inner" title="Inner" [modal]="true" [open]="inputs().inner">
        <ng-template #content>Inner</ng-template>
      </jig-dialog>
    `,
      imports: ['snackbarTrigger', 'dialog'],
    },
    {
      inputs: {
        options: { content: 'Saved', autoHide: false, closable: true },
        outer: true,
        inner: false,
      },
    }
  );
  const options = { content: 'Saved', autoHide: false, closable: true };
  const host = new JigSnackbarHostHarness(page);
  const outer = new JigDialogHarness(page.locator('#outer'));
  const inner = new JigDialogHarness(page.locator('#inner'));
  await outer.expectOpened();
  for (let i = 0; i < 5; i++) {
    await outer.content.getByTestId('show-snackbar').click();
  }
  await host.expectSnackbarCount(5);

  await test.step('a click reaches the snackbar and not the backdrop', async () => {
    await host.getSnackbarByIndex(4).close();
    await host.expectSnackbarCount(4);
    await outer.expectOpened();
  });

  await test.step('Escape closes the focused snackbar only', async () => {
    await page.keyboard.press('F6');
    await expect(host.getSnackbarByIndex(3).locator).toBeFocused();
    await page.keyboard.press('Escape');
    await host.expectSnackbarCount(3);
    await outer.expectOpened();
  });

  await test.step('a second dialog on top takes over', async () => {
    await handle.setInputs({ options, outer: true, inner: true });
    await inner.expectOpened();
    await expect(inner.wrapper.locator(host.locator)).toBeVisible();
    await host.getSnackbarByIndex(2).close();
    await host.expectSnackbarCount(2);
  });

  await test.step('closing it hands the snackbars back', async () => {
    await handle.setInputs({ options, outer: true, inner: false });
    await inner.expectOpened(false);
    await host.getSnackbarByIndex(1).close();
    await host.expectSnackbarCount(1);
    await outer.expectOpened();
  });

  await test.step('they survive a dialog that is destroyed while open', async () => {
    await handle.setInputs({ options, outer: false, inner: false });
    await expect(outer.locator).toHaveCount(0);
    await expect(host.getSnackbarByIndex().locator).toBeVisible();
    await host.getSnackbarByIndex().close();
    await host.expectSnackbarCount(0);
  });
});

test('the progress bar keeps its position when a modal dialog opens', async ({ page }) => {
  const options = { content: 'Saved', autoHide: 60_000 };
  const handle = await loadComponent(
    page,
    {
      template: `
      <snackbar-trigger [options]="inputs().options" />
      <jig-dialog title="Dialog" [modal]="true" [open]="inputs().open">
        <ng-template #content>Content</ng-template>
      </jig-dialog>
    `,
      imports: ['snackbarTrigger', 'dialog'],
    },
    { inputs: { options, open: false } }
  );
  // The wrapper disables animations; give the bar its real duration back.
  await page.addStyleTag({
    content: `jig-snackbar [data-jig-motion='exact'] { animation-duration: 60s !important; }`,
  });
  await page.getByTestId('show-snackbar').click();
  const bar = page.locator('jig-snackbar [data-jig-motion="exact"]');
  const time = () => bar.evaluate(el => Number(el.getAnimations()[0]?.currentTime ?? 0));
  await expect.poll(time).toBeGreaterThan(1500);

  await handle.setInputs({ options, open: true });
  await expect(page.locator('dialog jig-snackbar-host')).toBeVisible();
  await expect.poll(time, { timeout: 1000 }).toBeGreaterThan(1500);
});

test('the host draws no popover frame of its own', async ({ page }) => {
  await loadComponent(page, { template: `<snackbar-trigger />`, imports: ['snackbarTrigger'] });

  await page.getByTestId('show-snackbar').click();

  const host = new JigSnackbarHostHarness(page);
  // Only an open popover gets the user agent's frame.
  await expect(host.locator).toBeVisible();
  await expect(host.locator).toHaveCSS('border-top-width', '0px');
  await expect(host.locator).toHaveCSS('padding-top', '0px');
});

test('the host grows to the window before its text wraps', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await loadComponent(
    page,
    {
      template: `<snackbar-trigger [options]="inputs().options" />`,
      imports: ['snackbarTrigger'],
    },
    {
      inputs: {
        options: {
          content: 'Your settings were saved and will be used on all your devices.',
          autoHide: false,
          closable: true,
        },
      },
    }
  );
  await page.getByTestId('show-snackbar').click();

  const box = await new JigSnackbarHostHarness(page).getSnackbarByIndex().locator.boundingBox();
  // 12px gap to each side of the window.
  expect(box!.x).toBeCloseTo(12, 0);
  expect(box!.width).toBeCloseTo(336, 0);
});

test('actions move below the text instead of wrapping their labels', async ({ page }) => {
  const undo = { label: 'Undo', value: 'undo', kind: 'text' };
  const how = { label: 'Show me how', value: 'how', kind: 'text' };
  const content = 'Your settings were saved.';
  const handle = await loadComponent(
    page,
    {
      template: `<snackbar-trigger [options]="inputs().options" />`,
      imports: ['snackbarTrigger'],
    },
    { inputs: { options: { content, autoHide: false, closable: true, actions: [undo, how] } } }
  );
  const host = new JigSnackbarHostHarness(page);
  const show = () => page.getByTestId('show-snackbar').click();

  /** Whether the actions sit below the text; also asserts that every label stays on one line. */
  const actionsBelow = async (index: number) => {
    const snackbar = host.getSnackbarByIndex(index);
    const labels = await snackbar.locator.locator('jig-action-button button').evaluateAll(buttons =>
      buttons.map(button => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
      })
    );
    expect(labels.every(lines => lines === 1)).toBe(true);
    const body = (await snackbar.content.boundingBox())!;
    const actions = (await snackbar.actions.boundingBox())!;
    return actions.y >= body.y + body.height;
  };

  await show();
  await expect(host.getSnackbarByIndex().locator).toBeVisible();
  await handle.setInputs({
    options: { content, autoHide: false, closable: true, actions: [undo] },
  });
  await show();
  await expect(host.getSnackbarByIndex(1).locator).toBeVisible();

  for (const width of [320, 360, 390]) {
    await test.step(`${width}px`, async () => {
      await page.setViewportSize({ width, height: 640 });
      expect(await actionsBelow(0)).toBe(true);
      expect(await actionsBelow(1)).toBe(false);
    });
  }

  await test.step('wide window', async () => {
    await page.setViewportSize({ width: 1000, height: 640 });
    expect(await actionsBelow(0)).toBe(false);
    expect(await actionsBelow(1)).toBe(false);
  });
});

test('keyboard: arrows, Home and End follow the order on the screen', async ({ page }) => {
  await loadComponent(page, { template: `<snackbar-trigger />`, imports: ['snackbarTrigger'] });
  const host = new JigSnackbarHostHarness(page);
  for (let i = 0; i < 3; i++) {
    await page.getByTestId('show-snackbar').click();
  }
  await host.expectSnackbarCount(3);
  // The newest snackbar is last in the DOM and at the top of the stack.
  const [bottom, middle, top] = [0, 1, 2].map(index => host.getSnackbarByIndex(index));

  await page.keyboard.press('F6');
  await expect(top!.locator).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(middle!.locator).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(top!.locator).toBeFocused();
  await page.keyboard.press('End');
  await expect(bottom!.locator).toBeFocused();
  await page.keyboard.press('Home');
  await expect(top!.locator).toBeFocused();
});
