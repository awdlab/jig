import { type Locator, expect } from '@playwright/test';
import { JigHarness } from '../harness.js';
import { JigInputHarness } from './input.js';
import { JigMaskInputHarness } from './mask-input.js';

/**
 * Harness for `jig-time-input`: a `jig-mask-input` in masked mode, an `input[type="time"]` in
 * native mode.
 */
export class JigTimeInputHarness extends JigHarness {
  /** The masked field, present unless the control uses the native picker. */
  public readonly mask: JigMaskInputHarness;
  /** The native `input[type="time"]`, present in native mode. */
  public readonly native: JigInputHarness;

  constructor(locator: Locator) {
    super(locator);
    this.mask = new JigMaskInputHarness(locator.locator('jig-mask-input'));
    this.native = new JigInputHarness(locator.locator('input[type="time"]'));
  }

  /** Asserts whether the control renders the native picker. */
  public async expectNative(native = true): Promise<void> {
    await expect(this.native.locator).toHaveCount(native ? 1 : 0);
    await expect(this.mask.locator).toHaveCount(native ? 0 : 1);
  }
}
