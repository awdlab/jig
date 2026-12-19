import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, input } from '@angular/core';

import type { JigEditor } from '../editor/editor';

/**
 * Renders an editor's toolbar, built-in or from its `#toolbar` template, here instead of above
 * its document. The link popover opens at this toolbar's Link button.
 *
 * @example
 * <jig-editor-toolbar [editor]="notes" />
 * <jig-editor #notes [(value)]="html" />
 *
 * @category control
 */
@Component({
  selector: 'jig-editor-toolbar',
  imports: [NgTemplateOutlet],
  template: `
    @if (editor().toolbarBlock(); as block) {
      <ng-container *ngTemplateOutlet="block; context: { $implicit: true }" />
    }
  `,
})
export class JigEditorToolbar {
  /** The editor whose toolbar to render. */
  public readonly editor = input.required<JigEditor>();

  constructor() {
    effect(onCleanup => onCleanup(this.editor().attachToolbar()));
  }
}
