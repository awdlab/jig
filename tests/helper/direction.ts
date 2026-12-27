import type { Page } from '@playwright/test';

import { pageState } from './test';

/**
 * Render everything loaded from here on right-to-left.
 *
 * Applied before the app starts rather than after load, so the control's very
 * first paint is already RTL — a screenshot can never catch an LTR frame.
 *
 * Call it BEFORE the component is loaded.
 */
export async function useRtl(page: Page): Promise<void> {
  pageState(page).dir = 'rtl';
}
