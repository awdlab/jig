import { createControlTemplate } from '@awdlab/jig-themes/api';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';
import { inputFieldControlTemplate } from '@awdlab/jig-themes/templates/input-field';
import { popoverControlTemplate } from '@awdlab/jig-themes/templates/popover';
import { toolbarControlTemplate } from '@awdlab/jig-themes/templates/toolbar';

export const editorControlTemplate = createControlTemplate({
  scope: 'editor',
  classNames: [
    'root',
    'separator',
    'content',
    'editable',
    'link-form',
    'footer',
    'invalid',
    'readonly',
    'disabled',
  ],
  dependencies: [
    { class: 'toolbar', template: toolbarControlTemplate },
    { class: 'tool', template: buttonControlTemplate },
    { class: 'link-field', template: inputFieldControlTemplate },
    { class: 'link-popover', template: popoverControlTemplate },
  ],
});
