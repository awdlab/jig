import { createControlTemplate } from '@awdlab/jig-themes/api';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';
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
  ],
});
