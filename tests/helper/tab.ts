import test, { type Page } from '@playwright/test';

/** Moves focus to the next tab stop. Alt+Tab reaches buttons in WebKit, where plain Tab skips them. */
export async function pressTab(page: Page) {
  await page.keyboard.press(test.info().project.name === 'webkit' ? 'Alt+Tab' : 'Tab');
}

/** Whether the element's content overflows it in either direction. */
export function overflows(el: Element): boolean {
  return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}
