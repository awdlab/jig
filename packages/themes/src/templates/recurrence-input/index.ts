import { createControlTemplate } from '@awdlab/jig-themes/api';
import { buttonGroupControlTemplate } from '@awdlab/jig-themes/templates/button-group';
import { calendarControlTemplate } from '@awdlab/jig-themes/templates/calendar';
import { iconControlTemplate } from '@awdlab/jig-themes/templates/icon';
import { inputControlTemplate } from '@awdlab/jig-themes/templates/input';
import { popoverControlTemplate } from '@awdlab/jig-themes/templates/popover';
import { radioGroupControlTemplate } from '@awdlab/jig-themes/templates/radio-group';
import { selectControlTemplate } from '@awdlab/jig-themes/templates/select';
import { toggleButtonControlTemplate } from '@awdlab/jig-themes/templates/toggle-button';

export const recurrenceInputControlTemplate = createControlTemplate({
  scope: 'recurrence-input',
  classNames: [
    'root',
    'panel',
    'inline',
    'invalid',
    'input-field',
    'summary',
    'section',
    'section-title',
    'word',
    'controls',
    'weekdays',
    'pattern-fields',
    'end-options',
    'preview',
    'preview-item',
  ],
  dependencies: [
    { class: 'trigger-icon', template: iconControlTemplate },
    { class: 'popover', template: popoverControlTemplate },
    { class: 'start', template: calendarControlTemplate },
    { class: 'interval', template: inputControlTemplate },
    { class: 'frequency', template: selectControlTemplate },
    { class: 'weekday', template: toggleButtonControlTemplate },
    { class: 'weekday-group', template: buttonGroupControlTemplate },
    { class: 'pattern', template: radioGroupControlTemplate },
    { class: 'month-day', template: selectControlTemplate },
    { class: 'nth', template: selectControlTemplate },
    { class: 'day-kind', template: selectControlTemplate },
    { class: 'month', template: selectControlTemplate },
    { class: 'end', template: radioGroupControlTemplate },
    { class: 'count', template: inputControlTemplate },
    { class: 'until', template: calendarControlTemplate },
  ],
});
