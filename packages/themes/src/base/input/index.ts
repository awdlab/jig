import { createThemePart, css } from '@awdlab/jig-themes/api';
import { inputControlTemplate } from '@awdlab/jig-themes/templates/input';

const nativeSections = ['year', 'month', 'day', 'hour', 'minute', 'second', 'millisecond', 'ampm'];

/** Selects the focused section of a native date or time field, which themes style like a mask's active section. */
export function nativeActiveSection(root: string): string {
  return nativeSections
    .map(field => `${root}::-webkit-datetime-edit-${field}-field:focus`)
    .join(', ');
}

export const inputStyles = createThemePart({
  controlTemplate: inputControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('root')} {
        font-family: inherit;
        font-size: inherit;

        &:disabled,
        &:read-only,
        &[aria-readonly] {
          cursor: default;
        }

        &:is([type='date'], [type='time'], [type='datetime-local']) {
          appearance: none;
          min-height: 1lh;
        }
        /* jig controls open the picker from their own trigger icon. */
        &::-webkit-calendar-picker-indicator {
          display: none;
        }
        /* Safari centers the value of a native date or time field. */
        &::-webkit-date-and-time-value {
          text-align: start;
        }
        &::-webkit-datetime-edit,
        &::-webkit-datetime-edit-fields-wrapper {
          padding: 0;
        }
      }
    `,
  },
});
