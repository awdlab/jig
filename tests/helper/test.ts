import { test as base, type Browser, type Page } from '@playwright/test';
import type { TestHost } from '../../apps/test-wrapper/src/main.js';

export * from '@playwright/test';

declare global {
  interface Window {
    __jig_test_host: TestHost;
  }
}

type PageState = {
  /** Set by anything that only a new document can undo; the page is closed after the test. */
  needsReload: boolean;
  dir?: 'rtl';
};

// JIG_TEST_WRAPPER_URL lets a second worktree run against its own wrapper port.
export const WRAPPER_URL =
  process.env['JIG_TEST_WRAPPER_URL'] ??
  (process.env['CI'] ? 'http://localhost:4222' : 'http://hostmachine:4222');

const states = new WeakMap<Page, PageState>();

export function pageState(page: Page): PageState {
  const state = states.get(page);
  if (!state) throw new Error("Import `test` from 'tests/helper/test', not '@playwright/test'.");
  return state;
}

/**
 * Loads the component into a new document and closes the page after the test. Call it before
 * loading, in tests that patch built-ins or depend on code running for the first time.
 */
export function useNewDocument(page: Page): void {
  pageState(page).needsReload = true;
}

/** Marks the page for closing whenever a test calls one of the `methods`. */
function reloadAfter<T extends object>(page: Page, target: T, methods: (keyof T)[]): void {
  for (const method of methods) {
    const original = target[method] as (...args: unknown[]) => unknown;
    target[method] = ((...args: unknown[]) => {
      useNewDocument(page);
      return original.apply(target, args);
    }) as T[keyof T];
  }
}

async function openSharedPage(browser: Browser, fakeClock: boolean): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  if (fakeClock) await page.clock.install();
  await page.goto(WRAPPER_URL);
  // Makes Playwright add its own page listeners now, so the cleanup knows and keeps them.
  await page.locator('body').evaluate(() => {});
  await page.evaluate(() => window.__jig_test_host.prepare());

  reloadAfter(page, page, ['addInitScript', 'route', 'goto', 'reload', 'exposeFunction']);
  if (!fakeClock) {
    reloadAfter(page, page.clock, ['install', 'setFixedTime', 'setSystemTime', 'pauseAt']);
  }
  return page;
}

/** After a click, browsers stop showing focus rings on scripted focus until a key moves the focus. */
async function resetFocusVisible(page: Page): Promise<void> {
  await page.evaluate(() => document.body.append(document.createElement('input')));
  await page.keyboard.press('Tab');
  await page.evaluate(() => document.querySelector('input')?.remove());
}

/** Brings the page back to its state before the test, and fails the test when that is not possible. */
async function cleanUp(
  page: Page,
  fakeClock: boolean,
  viewport: Page extends { viewportSize(): infer V } ? V : never,
  colorScheme: 'light' | 'dark' | 'no-preference' | null | undefined
): Promise<void> {
  await page.evaluate(() => window.__jig_test_host.reset());
  for (const event of ['console', 'pageerror', 'dialog', 'request', 'response'] as const) {
    page.removeAllListeners(event);
  }
  for (const other of page.context().pages()) if (other !== page) await other.close();
  await page.mouse.up();
  await page.mouse.up({ button: 'right' });
  // Outside the page, so the next component is not hovered.
  await page.mouse.move(-1, -1);
  await resetFocusVisible(page);
  await page.emulateMedia({
    media: null,
    colorScheme: colorScheme ?? null,
    reducedMotion: null,
    forcedColors: null,
    contrast: null,
  });
  if (viewport && JSON.stringify(page.viewportSize()) !== JSON.stringify(viewport)) {
    await page.setViewportSize(viewport);
  }
  await page.context().clearCookies();
  if (fakeClock) await page.clock.setSystemTime(Date.now());
  const leftovers = await page.evaluate(() => window.__jig_test_host.findLeftovers());
  if (leftovers.length) {
    throw new Error(
      `The test left state behind that would leak into the next one:\n${leftovers.join('\n')}\n` +
        'Undo it at the end of the test, or call `useNewDocument(page)` before loading the component.'
    );
  }
}

type SharedPages = Map<'clock' | 'plain', Page>;

/**
 * Tests share one page per worker: loading a component starts a new app in it, and the page is
 * cleaned after each test. Tests that change what cannot be undone get a page of their own.
 */
export const test = base.extend<{ fakeClock: boolean }, { sharedPages: SharedPages }>({
  /** For files that mostly run at a fixed time: shares a page whose clock is already replaced. */
  fakeClock: [false, { option: true }],

  sharedPages: [
    // oxlint-disable-next-line no-empty-pattern -- Playwright requires the destructuring pattern
    async ({}, use) => {
      const pages: SharedPages = new Map();
      await use(pages);
      for (const page of pages.values()) await page.context().close();
    },
    { scope: 'worker', box: true },
  ],

  page: async (
    { browser, sharedPages, fakeClock, hasTouch, isMobile, viewport, colorScheme },
    use,
    testInfo
  ) => {
    const defaults = testInfo.project.use;
    const hasOwnContext =
      !!hasTouch !== !!defaults.hasTouch ||
      !!isMobile !== !!defaults.isMobile ||
      JSON.stringify(viewport) !== JSON.stringify(defaults.viewport);

    if (hasOwnContext) {
      const page = await (await browser.newContext()).newPage();
      states.set(page, { needsReload: true });
      await use(page);
      await page.context().close();
      return;
    }

    const key = fakeClock ? 'clock' : 'plain';
    const page = sharedPages.get(key) ?? (await openSharedPage(browser, fakeClock));
    sharedPages.set(key, page);
    const state: PageState = { needsReload: false };
    states.set(page, state);

    await use(page);

    // Forgotten first, so a page that fails to clean up is never handed to another test.
    sharedPages.delete(key);
    if (state.needsReload || testInfo.errors.length) {
      await page.context().close();
      return;
    }
    await cleanUp(page, fakeClock, viewport, colorScheme);
    sharedPages.set(key, page);
  },
});

export default test;
