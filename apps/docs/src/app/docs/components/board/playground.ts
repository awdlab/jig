import { Component, signal, viewChild } from '@angular/core';
import { applyBoardMove, JigBoard } from '@awdlab/jig/board';

import { JigDocsPlayground } from '../../../utils/playground/playground';

import type { BoardCard, BoardColumn } from '@awdlab/jig/board';

@Component({
  selector: 'jig-docs-board-playground',
  imports: [JigBoard, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigBoard', component: component() }]">
      <jig-board
        #ref
        class="flex-1"
        [columns]="columns"
        [cards]="cards()"
        (cardMoved)="cards.set(applyMove(cards(), $event))"
      />
    </jig-docs-playground>
  `,
})
export class JigDocsBoardPlayground {
  protected readonly component = viewChild('ref', { read: JigBoard });
  protected readonly applyMove = applyBoardMove;

  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'In progress', limit: 2 },
    { id: 'done', title: 'Done' },
  ];

  protected readonly cards = signal<BoardCard[]>([
    { id: '1', columnId: 'todo', title: 'Write the spec' },
    { id: '2', columnId: 'todo', title: 'Design the API' },
    { id: '3', columnId: 'doing', title: 'Build the control' },
    { id: '4', columnId: 'doing', title: 'Add keyboard support' },
    { id: '5', columnId: 'doing', title: 'Write the docs' },
    { id: '6', columnId: 'done', title: 'Set up the repository' },
  ]);
}
