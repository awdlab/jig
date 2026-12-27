import test, { expect, type Page } from './helper/test';
import { useRtl } from './helper/direction';
import { loadComponent } from './helper/load-component';

/** Everything about the page and its input state that one test could change for the next. */
function snapshot(page: Page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    const probe = document.body.appendChild(document.createElement('button'));
    probe.focus();
    const focusVisible = probe.matches(':focus-visible');
    probe.remove();
    return {
      html: [...html.attributes].map(({ name, value }) => `${name}=${value}`),
      body: [...document.body.attributes].map(({ name }) => name),
      addedStyles: [...document.head.querySelectorAll('style:not([jig-style])')].filter(style =>
        style.textContent?.includes('isolation-test')
      ).length,
      nodes: [...document.body.children].map(el => el.localName),
      storage: [localStorage.length, sessionStorage.length, document.cookie],
      size: [innerWidth, innerHeight],
      scroll: [scrollX, scrollY],
      title: document.title,
      boxSizing: getComputedStyle(document.body).boxSizing,
      dark: matchMedia('(prefers-color-scheme: dark)').matches,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      forcedColors: matchMedia('(forced-colors: active)').matches,
      global: 'isolationTest' in window,
      focusVisible,
      hovered: document.querySelectorAll('jig-root :hover').length,
    };
  });
}

const button = {
  template: `<button jigButton style="position: fixed; inset: 0">Hi</button>`,
  imports: ['button' as const],
};

// Serial tests run in order in one worker, so each sees the page the previous one used.
test.describe('a test leaves nothing behind for the next one', () => {
  test.describe.configure({ mode: 'serial' });

  let clean: Awaited<ReturnType<typeof snapshot>>;
  let sharedPage: Page;

  test('a clean page', async ({ page }) => {
    sharedPage = page;
    await loadComponent(page, button);
    clean = await snapshot(page);
  });

  test('a test that changes everything it can', async ({ page }) => {
    expect(page).toBe(sharedPage);
    await useRtl(page);
    await page.setViewportSize({ width: 500, height: 400 });
    await page.emulateMedia({
      colorScheme: 'dark',
      reducedMotion: 'reduce',
      forcedColors: 'active',
    });
    await loadComponent(
      page,
      {
        template: `<toast-trigger /><jig-dialog [open]="true" [modal]="true">Open</jig-dialog>`,
        imports: ['toastTrigger', 'dialog'],
      },
      undefined,
      { search: '?animations' }
    );
    await page.addStyleTag({ content: 'body { height: 5000px } /* isolation-test */' });
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('[data-testid="show-toast"]')?.click();
      document.documentElement.classList.add('dark');
      document.title = 'isolation-test';
      for (const { cssRules, ownerNode } of document.styleSheets) {
        if (ownerNode instanceof HTMLLinkElement) cssRules[0]?.parentStyleSheet?.deleteRule(0);
      }
      document.body.dataset['isolationTest'] = '';
      document.body.append(document.createElement('dialog'));
      document.querySelector<HTMLDialogElement>('body > dialog')?.showModal();
      localStorage.setItem('isolation-test', '1');
      sessionStorage.setItem('isolation-test', '1');
      document.cookie = 'isolation-test=1';
      Object.assign(window, { isolationTest: true });
      window.addEventListener('keydown', () => (document.title = 'leaked'));
      setInterval(() => document.body.classList.add('leaked'), 1);
      new MutationObserver(() => (document.title = 'leaked')).observe(document.body, {
        childList: true,
      });
      scrollTo(0, 1000);
    });
    await page.mouse.click(200, 200);
    await page.mouse.down();
    await expect(page.locator('jig-toast')).toHaveCount(1);
    expect(await snapshot(page)).not.toEqual(clean);
  });

  test('is followed by a clean page again', async ({ page }) => {
    expect(page).toBe(sharedPage);
    await loadComponent(page, button);
    await page.keyboard.press('a');
    await page.waitForTimeout(20);
    expect(await snapshot(page)).toEqual(clean);
    expect(await page.title()).toBe('TestWrapper');
    await expect(page.locator('jig-toast')).toHaveCount(0);
  });

  test('a test that needs a new document', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2020-01-01T12:00:00'));
    await loadComponent(page, button);
    expect(await page.evaluate(() => new Date().getFullYear())).toBe(2020);
  });

  test('is followed by a different page with a running clock', async ({ page }) => {
    expect(page).not.toBe(sharedPage);
    await loadComponent(page, button);
    expect(await page.evaluate(() => new Date().getFullYear())).toBeGreaterThan(2020);
    expect(await snapshot(page)).toEqual(clean);
  });
});

test.describe('a test that patches a built-in', () => {
  test.fail();

  test('fails, because that cannot be undone', async ({ page }) => {
    await loadComponent(page, button);
    await page.evaluate(() => {
      HTMLElement.prototype.click = () => {};
    });
  });
});
