import { Component, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigAvatar } from '@awdlab/jig/avatar';
import { applyBoardMove, JigBoard } from '@awdlab/jig/board';
import { JigCheckbox } from '@awdlab/jig/checkbox';

import type { BoardCard, BoardCardMove, BoardColumn } from '@awdlab/jig/board';

interface Task extends BoardCard {
  done: boolean;
  assignee: string;
}

@Component({
  selector: 'jig-demo-board-custom-card',
  imports: [JigBoard, JigTemplate, JigCheckbox, JigAvatar],
  template: `<jig-board
    #board
    style="height: 24rem"
    [columns]="columns"
    [cards]="cards()"
    (cardMoved)="move($event)"
  >
    <ng-template #card let-card [jigTemplate]="board.templateTypes.card">
      <div class="flex items-center gap-2">
        <jig-checkbox
          [label]="'Done: ' + card.title"
          [value]="asTask(card).done"
          (valueChange)="setDone(card.id, $event)"
        />
        <span class="flex-1" [class.line-through]="asTask(card).done">{{ card.title }}</span>
        <jig-avatar [initials]="asTask(card).assignee" [size]="24" />
      </div>
    </ng-template>
  </jig-board>`,
})
export class Demo_Board_CustomCard {
  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do' },
    { id: 'doing', title: 'In progress' },
    { id: 'done', title: 'Done' },
  ];

  protected readonly cards = signal<Task[]>([
    { id: '1', columnId: 'todo', title: 'Write the spec', done: false, assignee: 'AL' },
    { id: '2', columnId: 'todo', title: 'Design the API', done: false, assignee: 'BK' },
    { id: '3', columnId: 'doing', title: 'Build the control', done: false, assignee: 'CM' },
    { id: '4', columnId: 'done', title: 'Set up the repository', done: true, assignee: 'AL' },
  ]);

  protected move(move: BoardCardMove): void {
    this.cards.set(applyBoardMove(this.cards(), move as BoardCardMove<Task>));
  }

  protected asTask(card: BoardCard): Task {
    return card as Task;
  }

  protected setDone(id: string, done: boolean | null | undefined): void {
    this.cards.update(cards => cards.map(c => (c.id === id ? { ...c, done: !!done } : c)));
  }
}
