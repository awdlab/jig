import { expect, type Locator } from '@playwright/test';
import { JigHarness } from '../harness.js';

/** Drives a `jig-editor`: its document, toolbar buttons and link form. */
export class JigEditorHarness extends JigHarness {
  /** The editable document. */
  public readonly content: Locator;
  public readonly toolbar: Locator;
  public readonly linkInput: Locator;

  constructor(locator: Locator) {
    super(locator);
    this.content = locator.locator('[role="textbox"]');
    this.toolbar = locator.locator('jig-toolbar');
    this.linkInput = locator.locator('input[type="url"]');
  }

  /** A toolbar button by its accessible name. */
  public tool(name: string): Locator {
    return this.toolbar.getByRole('button', { name, exact: true });
  }

  /** Waits for Tiptap to load. */
  public async expectReady() {
    await expect(this.content).toBeVisible();
  }

  public override async focus() {
    await this.content.focus();
  }

  public async type(text: string) {
    await this.content.click();
    await this.page.keyboard.type(text);
  }

  /** Pastes HTML at the caret, without the system clipboard. */
  public async paste(html: string) {
    await this.content.click();
    await this.content.evaluate((element, data) => {
      const event = new Event('paste', { bubbles: true, cancelable: true });
      const clipboardData = {
        files: [],
        getData: (type: string) => (type === 'text/html' ? data : ''),
      };
      Object.defineProperty(event, 'clipboardData', { value: clipboardData });
      element.dispatchEvent(event);
    }, html);
  }

  public async expectContent(text: string) {
    await expect(this.content).toHaveText(text);
  }

  public async expectToolPressed(name: string, pressed: boolean) {
    await expect(this.tool(name)).toHaveAttribute('aria-pressed', String(pressed));
  }
}
