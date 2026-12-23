import { createControlTemplate } from '@awdlab/jig-themes/api';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';

export const snackbarControlTemplate = createControlTemplate({
  scope: 'snackbar',
  classNames: [
    'root',
    'host',
    'body',
    'anim-enter',
    'anim-leave',
    'default-header',
    'default-header-text',
    'default-content',
    'actions',
    'progress-bar',
    'close-button',
    'sr-only',
    'color-*',
  ],
  // Projected slot so `d()` yields the buttons' raw classes, since they render inside `jig-action-button`.
  dependencies: [{ class: 'button', template: buttonControlTemplate, projected: true }],
});
