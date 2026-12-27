import { JigMenuHarness, JigSwitchHarness } from '@awdlab/jig-playwright';
import test, { expect, type Locator, type Page } from '../helper/test';
import { loadComponent } from '../helper/load-component';

const COLORS = [
  'primary',
  'secondary',
  'accent',
  'surface',
  'info',
  'success',
  'warning',
  'error',
] as const;

/** WCAG contrast of a text colour against its own background, or of any other colour against the page. */
const contrast = (locator: Locator, property: 'color' | 'outlineColor' | 'backgroundColor') =>
  locator.evaluate((el, prop) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d')!;
    const page = getComputedStyle(document.documentElement).getPropertyValue(
      '--jig-color-background'
    );
    const [a, b] = [
      getComputedStyle(el)[prop],
      prop === 'color' ? getComputedStyle(el).backgroundColor : page,
    ].map(color => {
      // The page goes below, so that a translucent color counts as it is seen.
      for (const layer of [page, color]) {
        context.fillStyle = layer;
        context.fillRect(0, 0, 1, 1);
      }
      const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(value => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
    });
    return (Math.max(a!, b!) + 0.05) / (Math.min(a!, b!) + 0.05);
  }, property);

async function loadButtons(page: Page, scheme: 'light' | 'dark', theme: string) {
  await page.emulateMedia({ colorScheme: scheme });
  await loadComponent(
    page,
    {
      template: COLORS.map(
        color => `<button jigButton kind="primary" color="${color}">${color}</button>`
      ).join(''),
      imports: ['button'],
    },
    {},
    { search: `?theme=${theme}` }
  );
  await page.evaluate(
    dark => document.documentElement.classList.toggle('dark', dark),
    scheme === 'dark'
  );
}

for (const scheme of ['light', 'dark'] as const) {
  for (const theme of ['nova', 'shade', 'material']) {
    test(`filled buttons keep readable text (${theme}, ${scheme})`, async ({ page }) => {
      await loadButtons(page, scheme, theme);

      for (const color of COLORS) {
        const button = page.getByRole('button', { name: color });
        // Polled, because the background fades between states.
        const expectReadable = (state: string) =>
          expect
            .poll(() => contrast(button, 'color'), { message: `${color}, ${state}` })
            .toBeGreaterThanOrEqual(4.5);

        await expectReadable('at rest');
        await button.hover();
        await expectReadable('hover');
        await page.mouse.down();
        await expectReadable('pressed');
        await page.mouse.up();
      }
    });
  }

  for (const theme of ['nova', 'material']) {
    test(`filled buttons have a visible focus ring (${theme}, ${scheme})`, async ({ page }) => {
      await loadButtons(page, scheme, theme);

      for (const color of COLORS) {
        const button = page.getByRole('button', { name: color });
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused();
        expect(await contrast(button, 'outlineColor'), `${color}, ring`).toBeGreaterThanOrEqual(3);
      }
    });
  }

  test(`a switch that is off and the focused menu item stand out (${scheme})`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-switch /><jig-menu [items]="inputs().items" />`,
        imports: ['switch', 'menu'],
      },
      {
        inputs: {
          items: [
            { id: 1, label: 'Cut' },
            { id: 2, label: 'Copy' },
          ],
        },
      }
    );
    await page.evaluate(
      dark => document.documentElement.classList.toggle('dark', dark),
      scheme === 'dark'
    );
    const switchControl = new JigSwitchHarness(page.locator('jig-switch'));
    const track = page.locator(switchControl.classes.track);
    const menu = new JigMenuHarness(page.locator('jig-menu'));

    await expect.poll(() => contrast(track, 'backgroundColor')).toBeGreaterThanOrEqual(3);

    await menu.getItemByIndex(0).focus();
    await page.keyboard.press('ArrowDown');
    await expect(menu.getItemByIndex(1)).toHaveCSS('outline-style', 'solid');
    expect(await contrast(menu.getItemByIndex(1), 'outlineColor')).toBeGreaterThanOrEqual(3);
  });
}
