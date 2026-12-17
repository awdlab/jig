import { createControlTemplate } from '@awdlab/jig-themes/api';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';
import { selectButtonControlTemplate } from '@awdlab/jig-themes/templates/select-button';

export const plannerHeaderControlTemplate = createControlTemplate({
  scope: 'planner-header',
  classNames: ['root', 'navigation', 'title', 'views'],
  dependencies: [
    { class: 'today', template: buttonControlTemplate },
    { class: 'previous', template: buttonControlTemplate },
    { class: 'next', template: buttonControlTemplate },
    { class: 'view-switch', template: selectButtonControlTemplate },
  ],
});
