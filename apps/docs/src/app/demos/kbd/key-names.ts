import { Component } from '@angular/core';
import { JigKbd } from '@awdlab/jig/kbd';

@Component({
  selector: 'jig-demo-kbd-key-names',
  imports: [JigKbd],
  template: `
    <div class="flex flex-wrap items-center gap-4 p-4">
      <jig-kbd shortcut="mod+shift+a" keyNames />
      <jig-kbd shortcut="ctrl+alt+delete" keyNames />
      <jig-kbd shortcut="escape" keyNames />
      <jig-kbd shortcut="mod+arrowup" keyNames />
      <jig-kbd shortcut="f2" keyNames />
    </div>
  `,
})
export class Demo_Kbd_KeyNames {}
