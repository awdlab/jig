import { Component, computed, signal } from '@angular/core';
import { type MenuItem, JigMenu } from '@awdlab/jig/menu';

@Component({
  selector: 'jig-demo-menu-checked',
  imports: [JigMenu],
  template: `<jig-menu [items]="items()" />`,
})
export class Demo_Menu_Checked {
  protected readonly sortBy = signal('name');
  protected readonly showHidden = signal(true);

  protected readonly items = computed<MenuItem[]>(() => [
    ...['Name', 'Date', 'Size'].map(label => {
      const id = label.toLowerCase();
      return {
        id,
        label,
        type: 'radio' as const,
        checked: this.sortBy() === id,
        callback: () => this.sortBy.set(id),
      };
    }),
    { separator: true },
    {
      id: 'hidden',
      label: 'Show hidden files',
      type: 'checkbox',
      checked: this.showHidden(),
      callback: () => this.showHidden.update(value => !value),
    },
  ]);
}
