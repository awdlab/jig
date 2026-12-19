import { Component, signal } from '@angular/core';
import { JigBoard } from '@awdlab/jig/board';

import type { BoardCard, BoardColumn } from '@awdlab/jig/board';

@Component({
  selector: 'jig-demo-board-readonly',
  imports: [JigBoard],
  template: `<jig-board
      style="height: 20rem"
      readonly
      [columns]="columns"
      [cards]="cards"
      (cardClicked)="clicked.set($event.card.title ?? $event.card.id)"
    />
    <p>Last opened card: {{ clicked() ?? 'none' }}</p>`,
})
export class Demo_Board_Readonly {
  protected readonly clicked = signal<string | null>(null);

  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'In progress' },
    { id: 'done', title: 'Done' },
  ];

  protected readonly cards: BoardCard[] = [
    { id: '1', columnId: 'todo', title: 'Write the spec' },
    { id: '2', columnId: 'doing', title: 'Build the control' },
    { id: '3', columnId: 'doing', title: 'Add keyboard support' },
    { id: '4', columnId: 'done', title: 'Set up the repository' },
  ];
}
