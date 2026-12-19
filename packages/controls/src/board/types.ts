/** A column of a board. */
export interface BoardColumn {
  /** Unique id of the column. */
  id: string;
  /** Title shown in the column header. */
  title: string;
  /** Optional soft card limit, never enforced by the model helpers. */
  limit?: number;
  /** Number of cards shown at first; the rest sit behind a "Show more" button. Unset shows every card. */
  shown?: number;
  /** Number of cards each "Show more" click reveals. Defaults to {@link shown}. */
  showMoreStep?: number;
}

/** A card of a board. The array order of cards within a column is their display order. */
export interface BoardCard {
  /** Unique id of the card. */
  id: string;
  /** Id of the column the card lives in. */
  columnId: string;
  /** Optional title shown on the card. */
  title?: string;
}

/** A card moved into a column. */
export interface BoardCardMove<T extends BoardCard = BoardCard> {
  /** The card that was moved. */
  card: T;
  /** Id of the column the card moves into. */
  toColumnId: string;
  /** Position among the target column's cards with the moved card removed. */
  index: number;
}

/** A column moved to a new position. */
export interface BoardColumnMove {
  /** The column that was moved. */
  column: BoardColumn;
  /** Position among the columns with the moved column removed. */
  index: number;
}
