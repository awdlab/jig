import { describe, expect, it } from 'vitest';

import { applyBoardColumnMove, applyBoardMove } from './move';
import type { BoardCard, BoardColumn } from './types';

const card = (id: string, columnId: string): BoardCard => ({ id, columnId });
const layout = (cards: BoardCard[]) => cards.map(c => `${c.columnId}:${c.id}`);

const cards = [card('a', 'todo'), card('b', 'todo'), card('c', 'doing'), card('d', 'todo')];
const columns: BoardColumn[] = [
  { id: 'todo', title: 'Todo' },
  { id: 'doing', title: 'Doing', limit: 1 },
  { id: 'done', title: 'Done' },
];

describe('applyBoardMove', () => {
  it('moves to an empty column', () => {
    const result = applyBoardMove(cards, { card: cards[0], toColumnId: 'done', index: 0 });
    expect(layout(result)).toEqual(['todo:b', 'doing:c', 'todo:d', 'done:a']);
  });

  it('moves to index 0', () => {
    const result = applyBoardMove(cards, { card: cards[2], toColumnId: 'todo', index: 0 });
    expect(layout(result)).toEqual(['todo:c', 'todo:a', 'todo:b', 'todo:d']);
  });

  it('moves to the end', () => {
    const result = applyBoardMove(cards, { card: cards[2], toColumnId: 'todo', index: 3 });
    expect(layout(result)).toEqual(['todo:a', 'todo:b', 'todo:d', 'todo:c']);
    // an index past the end is clamped
    expect(applyBoardMove(cards, { card: cards[2], toColumnId: 'todo', index: 99 })).toEqual(
      result
    );
  });

  it('reorders inside the same column', () => {
    const result = applyBoardMove(cards, { card: cards[0], toColumnId: 'todo', index: 1 });
    expect(layout(result)).toEqual(['todo:b', 'doing:c', 'todo:a', 'todo:d']);
  });

  it("keeps other columns' order", () => {
    const more = [...cards, card('e', 'doing'), card('f', 'doing')];
    const result = applyBoardMove(more, { card: more[1], toColumnId: 'doing', index: 1 });
    expect(result.filter(c => c.columnId === 'doing').map(c => c.id)).toEqual(['c', 'b', 'e', 'f']);
    expect(result.filter(c => c.columnId === 'todo').map(c => c.id)).toEqual(['a', 'd']);
  });

  it('does not mutate input', () => {
    const input = cards.map(c => ({ ...c }));
    const snapshot = structuredClone(input);
    const result = applyBoardMove(input, { card: input[0], toColumnId: 'done', index: 0 });
    expect(input).toEqual(snapshot);
    expect(result).not.toBe(input);
    expect(result.find(c => c.id === 'b')).toBe(input[1]);
  });

  it('limit is ignored by the helper', () => {
    const result = applyBoardMove(cards, { card: cards[0], toColumnId: 'doing', index: 1 });
    expect(result.filter(c => c.columnId === 'doing').map(c => c.id)).toEqual(['c', 'a']);
  });
});

describe('applyBoardColumnMove', () => {
  it('column move to first', () => {
    const result = applyBoardColumnMove(columns, { column: columns[2], index: 0 });
    expect(result.map(c => c.id)).toEqual(['done', 'todo', 'doing']);
  });

  it('column move to last', () => {
    const result = applyBoardColumnMove(columns, { column: columns[0], index: 2 });
    expect(result.map(c => c.id)).toEqual(['doing', 'done', 'todo']);
    expect(columns.map(c => c.id)).toEqual(['todo', 'doing', 'done']);
  });
});
