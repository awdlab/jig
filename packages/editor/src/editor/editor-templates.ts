import { computed, contentChild, Directive, input, TemplateRef } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { ValueControlBase } from '@awdlab/jig/base';

import type { Editor } from '@tiptap/core';

/** The context of an editor footer template. */
export interface EditorFooterContext {
  /** The Tiptap editor, `null` until it has loaded. */
  $implicit: Editor | null;
  /** The number of words in the document. */
  words: number;
  /** The number of characters in the document, without markup. */
  characters: number;
}

@Directive()
export abstract class EditorTemplates extends ValueControlBase<'editor', string | null> {
  private readonly _userFooterTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.footer>>('footer');
  /**
   * A footer below the document, e.g. for a word count or save state; without one no footer is shown.
   * Can also be set using an `<ng-template>` element with `#footer` template reference variable.
   */
  public readonly templateFooter = input<TemplateRef<typeof this.templateTypes.footer> | null>(
    null
  );
  protected readonly footerTemplate = computed(
    () => this._userFooterTemplate() ?? this.templateFooter()
  );

  /**
   * Types for the editor templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the footer template.
     */
    footer: EditorFooterContext;
  }>();
}
