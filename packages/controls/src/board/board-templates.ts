import { computed, contentChild, Directive, input, TemplateRef, viewChild } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { JigBase } from '@awdlab/jig/base';

import type { BoardCard, BoardColumn } from './types';

/** Context of the column header and footer templates. */
export type BoardColumnTemplateType = {
  /** The column. */
  $implicit: BoardColumn;
  /** Number of cards in the column. */
  count: number;
};

/** Context of the card template. */
export type BoardCardTemplateType = {
  /** The card. */
  $implicit: BoardCard;
};

@Directive()
export abstract class BoardTemplates extends JigBase<'board'> {
  private readonly _defaultCardTemplate =
    viewChild.required<TemplateRef<typeof this.templateTypes.card>>('defaultCardTemplate');
  private readonly _userCardTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.card>>('card');
  /**
   * Custom template for the content of a card; the card element itself stays the single tab stop.
   * Can also be set using an `<ng-template>` element with `#card` template reference variable.
   */
  public readonly templateCard = input<TemplateRef<typeof this.templateTypes.card> | null>(null);
  protected readonly cardTemplate = computed(
    () => this._userCardTemplate() ?? this.templateCard() ?? this._defaultCardTemplate()
  );

  private readonly _defaultColumnHeaderTemplate = viewChild.required<
    TemplateRef<typeof this.templateTypes.column>
  >('defaultColumnHeaderTemplate');
  private readonly _userColumnHeaderTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.column>>('columnHeader');
  /**
   * Custom template for a column header, which defaults to the title and the card count.
   * Can also be set using an `<ng-template>` element with `#columnHeader` template reference variable.
   */
  public readonly templateColumnHeader = input<TemplateRef<
    typeof this.templateTypes.column
  > | null>(null);
  protected readonly columnHeaderTemplate = computed(
    () =>
      this._userColumnHeaderTemplate() ??
      this.templateColumnHeader() ??
      this._defaultColumnHeaderTemplate()
  );

  private readonly _userColumnFooterTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.column>>('columnFooter');
  /**
   * Custom template rendered below the cards of each column; nothing is rendered without one.
   * Can also be set using an `<ng-template>` element with `#columnFooter` template reference variable.
   */
  public readonly templateColumnFooter = input<TemplateRef<
    typeof this.templateTypes.column
  > | null>(null);
  protected readonly columnFooterTemplate = computed(
    () => this._userColumnFooterTemplate() ?? this.templateColumnFooter()
  );

  /**
   * Types for the board templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the card template.
     */
    card: BoardCardTemplateType;
    /**
     * Type of the template variable for the column header and footer templates.
     */
    column: BoardColumnTemplateType;
  }>();
}
