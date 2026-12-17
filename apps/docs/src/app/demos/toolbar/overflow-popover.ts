import { Component } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import tablerBlockquote from '@iconify/icons-tabler/blockquote.js';
import tablerBold from '@iconify/icons-tabler/bold.js';
import tablerCode from '@iconify/icons-tabler/code.js';
import tablerItalic from '@iconify/icons-tabler/italic.js';
import tablerLink from '@iconify/icons-tabler/link.js';
import tablerList from '@iconify/icons-tabler/list.js';
import tablerPhoto from '@iconify/icons-tabler/photo.js';
import tablerStrikethrough from '@iconify/icons-tabler/strikethrough.js';
import tablerUnderline from '@iconify/icons-tabler/underline.js';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { JigToolbar, JigToolbarRegion } from '@awdlab/jig/toolbar';
import { JigTooltip } from '@awdlab/jig/tooltip';

@Component({
  selector: 'jig-demo-toolbar-overflow-popover',
  imports: [JigButton, JigIcon, JigToolbar, JigToolbarRegion, JigTooltip, JigTemplate],
  // Icon-only in the bar, icon plus label in the popover — one template, two renderings.
  template: `<div class="max-w-96">
    <jig-toolbar overflow="popover">
      <jig-toolbar-region #region placement="start">
        @for (action of actions; track action.label) {
          <ng-template #item let-ctx [jigTemplate]="region.templateTypes.item">
            <button
              jigButton
              kind="text"
              color="surface"
              [class.w-full]="ctx.overflowed"
              [class.justify-start]="ctx.overflowed"
              [attr.aria-label]="ctx.overflowed ? null : action.label"
              [jigTooltip]="ctx.overflowed ? '' : action.label"
            >
              <jig-icon [icon]="action.icon" />
              @if (ctx.overflowed) {
                {{ action.label }}
              }
            </button>
          </ng-template>
        }
      </jig-toolbar-region>
    </jig-toolbar>
  </div>`,
})
export class Demo_Toolbar_OverflowPopover {
  protected readonly actions = [
    { label: 'Bold', icon: tablerBold },
    { label: 'Italic', icon: tablerItalic },
    { label: 'Underline', icon: tablerUnderline },
    { label: 'Strikethrough', icon: tablerStrikethrough },
    { label: 'Bulleted list', icon: tablerList },
    { label: 'Quote', icon: tablerBlockquote },
    { label: 'Code block', icon: tablerCode },
    { label: 'Link', icon: tablerLink },
    { label: 'Image', icon: tablerPhoto },
  ];
}
