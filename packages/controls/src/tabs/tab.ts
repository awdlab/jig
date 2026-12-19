import { afterRenderEffect, Component, input, signal } from '@angular/core';
import { provideSelf } from '@awdlab/jig/base';

import { TabTemplates } from './tab-templates';

/**
 * @category control
 */
@Component({
  selector: 'jig-tab',
  imports: [],
  templateUrl: './tab.html',

  providers: [provideSelf(JigTab)],
})
export class JigTab extends TabTemplates {
  protected readonly theme = null;
  /**
   * The unique identifier for the tab.
   */
  public readonly tabId = input.required<string>();

  /**
   * Useful for accessing the {@link tabId} in a safe way, without worrying about timing.
   */
  public readonly safeTabId = signal<string | null>(null);

  constructor() {
    super();

    afterRenderEffect(() => {
      this.safeTabId.set(this.tabId());
    });
  }
}
