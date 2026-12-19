import { Component, signal } from '@angular/core';
import { applyBoardMove, JigBoard } from '@awdlab/jig/board';

import type { BoardCard, BoardColumn } from '@awdlab/jig/board';

@Component({
  selector: 'jig-demo-board-limits',
  imports: [JigBoard],
  template: `<jig-board
    style="height: 24rem"
    [columns]="columns"
    [cards]="cards()"
    (cardMoved)="cards.set(applyMove(cards(), $event))"
  />`,
})
export class Demo_Board_Limits {
  protected readonly applyMove = applyBoardMove;

  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'In progress', limit: 2 },
    { id: 'done', title: 'Done', shown: 2, showMoreStep: 1 },
  ];

  protected readonly cards = signal<BoardCard[]>([
    { id: '1', columnId: 'todo', title: 'Plan the sprint' },
    { id: '2', columnId: 'todo', title: 'Groom the backlog' },
    { id: '3', columnId: 'doing', title: 'Build the control' },
    { id: '4', columnId: 'doing', title: 'Add keyboard support' },
    { id: '5', columnId: 'doing', title: 'Write the docs' },
    { id: '6', columnId: 'done', title: 'Set up the repo' },
    { id: '7', columnId: 'done', title: 'Pick a theme' },
    { id: '8', columnId: 'done', title: 'Draft the API' },
    { id: '9', columnId: 'done', title: 'Sketch the layout' },
    { id: '10', columnId: 'done', title: 'Collect feedback' },
  ]);
}
