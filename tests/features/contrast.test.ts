import test, { expect, type Locator } from '@playwright/test';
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

/** WCAG contrast of a CSS property's colour against the element's own or the page background. */
const contrast = (locator: Locator, property: 'color' | 'outlineColor') =>
  locator.evaluate((el, prop) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d')!;
    const [a, b] = [
      getComputedStyle(el)[prop],
      prop === 'color'
        ? getComputedStyle(el).backgroundColor
        : getComputedStyle(document.documentElement).getPropertyValue('--jig-color-background'),
    ].map(color => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(value => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
    });
    return (Math.max(a!, b!) + 0.05) / (Math.min(a!, b!) + 0.05);
  }, property);

for (const scheme of ['light', 'dark'] as const) {
  test(`filled buttons keep readable text and a visible ring (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await loadComponent(page, {
      template: COLORS.map(
        color => `<button jigButton kind="primary" color="${color}">${color}</button>`
      ).join(''),
      imports: ['button'],
    });
    await page.evaluate(
      dark => document.documentElement.classList.toggle('dark', dark),
      scheme === 'dark'
    );

    for (const color of COLORS) {
      const button = page.getByRole('button', { name: color });
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused();
      expect(await contrast(button, 'outlineColor'), `${color}, ring`).toBeGreaterThanOrEqual(3);
    }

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
