import type { BoardCard, BoardCardMove, BoardColumn, BoardColumnMove } from './types';

/** Inserts `item` into `list` at `index`, clamped to the list bounds. */
const insertAt = <T>(list: readonly T[], index: number, item: T): T[] => {
  const at = Math.max(0, Math.min(index, list.length));
  return [...list.slice(0, at), item, ...list.slice(at)];
};

/** Returns a new card array with the card moved into the target column at the given index. */
export const applyBoardMove = <T extends BoardCard>(
  cards: readonly T[],
  { card, toColumnId, index }: BoardCardMove<T>
): T[] => {
  const rest = cards.filter(c => c.id !== card.id);
  const target = rest.filter(c => c.columnId === toColumnId);
  const moved = { ...card, columnId: toColumnId };
  const at = Math.max(0, Math.min(index, target.length));
  // before the card currently at the index, else after the column's last card, else the end
  const anchor =
    at < target.length
      ? rest.indexOf(target[at] as T)
      : target.length
        ? rest.indexOf(target[at - 1] as T) + 1
        : rest.length;
  return insertAt(rest, anchor, moved);
};

/** Returns a new column array with the column moved to the given index. */
export const applyBoardColumnMove = (
  columns: readonly BoardColumn[],
  { column, index }: BoardColumnMove
): BoardColumn[] =>
  insertAt(
    columns.filter(c => c.id !== column.id),
    index,
    column
  );
