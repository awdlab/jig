import { Component, signal } from '@angular/core';
import { applyBoardColumnMove, applyBoardMove, JigBoard } from '@awdlab/jig/board';

import type { BoardCard, BoardColumn } from '@awdlab/jig/board';

@Component({
  selector: 'jig-demo-board-basic',
  imports: [JigBoard],
  template: `<jig-board
    style="height: 24rem"
    columnsMovable
    [columns]="columns()"
    [cards]="cards()"
    (cardMoved)="cards.set(applyMove(cards(), $event))"
    (columnMoved)="columns.set(applyColumnMove(columns(), $event))"
  />`,
})
export class Demo_Board_Basic {
  protected readonly applyMove = applyBoardMove;
  protected readonly applyColumnMove = applyBoardColumnMove;

  protected readonly columns = signal<BoardColumn[]>([
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'In progress' },
    { id: 'done', title: 'Done' },
  ]);

  protected readonly cards = signal<BoardCard[]>([
    { id: '1', columnId: 'todo', title: 'Write the spec' },
    { id: '2', columnId: 'todo', title: 'Design the API' },
    { id: '3', columnId: 'todo', title: 'Review the theme' },
    { id: '4', columnId: 'doing', title: 'Build the control' },
    { id: '5', columnId: 'doing', title: 'Add keyboard support' },
    { id: '6', columnId: 'done', title: 'Set up the repository' },
  ]);
}
