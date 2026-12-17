import { contentChild, Directive, TemplateRef } from '@angular/core';
import { JigBase } from '@awdlab/jig/base';

@Directive()
export abstract class TabTemplates extends JigBase<'tabs'> {
  /** The tab's panel content, set with an `<ng-template #content>` child. */
  public readonly content = contentChild<TemplateRef<unknown>>('content');
  /** The tab's header, set with an `<ng-template #header>` child. */
  public readonly header = contentChild<TemplateRef<unknown>>('header');
}
