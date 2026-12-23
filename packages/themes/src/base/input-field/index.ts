import { createThemePart, css } from '@awdlab/jig-themes/api';
import { inputFieldControlTemplate } from '@awdlab/jig-themes/templates/input-field';

export const inputFieldStyles = createThemePart({
  controlTemplate: inputFieldControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('host')} {
        display: block;
      }
      ${c('root')}, ${c('label')} {
        box-sizing: border-box;
      }
      ${c('root')} {
        cursor: text;
        display: flex;
        align-items: center;
        width: 100%;
        min-height: fit-content;
        overflow: auto;
        /* Special handling for bitwarden autofill scale animation (causes unwanted overflow): */
        &:has(.com-bitwarden-browser-animated-fill) {
          overflow: hidden;
        }
        &:has(textarea) {
          resize: both;
        }

        /* The input claims the field padding (--fieldPadX/Y/Top) via negative margins so clicks in the padding reach it. */
        & ${d('input', 'root')} {
          background: transparent;
          border: none;
          outline: none;
          resize: none;
          box-sizing: border-box;
          align-self: stretch;
          --fieldClaimStart: var(--fieldPadX, 0px);
          --fieldClaimEnd: var(--fieldPadX, 0px);
          --fieldClaimTop: var(--fieldPadTop, var(--fieldPadY, 0px));
          width: calc(100% + var(--fieldClaimStart) + var(--fieldClaimEnd));
          margin-block: calc(-1 * var(--fieldClaimTop)) calc(-1 * var(--fieldPadY, 0px));
          margin-inline: calc(-1 * var(--fieldClaimStart)) calc(-1 * var(--fieldClaimEnd));
          padding-block: var(--fieldClaimTop) var(--fieldPadY, 0px);
          padding-inline: var(--fieldClaimStart) var(--fieldClaimEnd);
        }
        /* A textarea scrolls its padding away, so its text would run through the label strip. */
        :is(${c('label-kind-in')}, ${c('label-kind-floatIn')}) & textarea${d('input', 'root')} {
          --fieldClaimTop: 0px;
        }
        /* Anything following the input — a sibling (select's dropdown icon) or a sibling of
           one of its wrappers (the field's clear button) — owns the trailing strip. */
        & ${d('input', 'root')}:not(:last-child), & :not(:last-child) ${d('input', 'root')} {
          --fieldClaimEnd: 0px;
        }
        /* Same for anything preceding it (tag-input's tags): without this the input's
           negative leading margin covers that content and swallows its clicks. */
        & ${d('input', 'root')}:not(:first-child), & :not(:first-child) ${d('input', 'root')} {
          --fieldClaimStart: 0px;
        }

        &:has(${d('input', 'root')}:disabled), &:has(${d('mask', 'disabled')}) {
          cursor: default;
        }
        &:has(${d('input', 'root')}[aria-readonly]), &:has(${d('input', 'root')}:read-only), &:has(${d('mask', 'readonly')}) {
          cursor: default;
        }

        /* A projected non-editable select trigger opens on a click anywhere in the field. */
        &:has([role='combobox']:not(input):not([disabled]):not([aria-readonly='true'])) {
          cursor: pointer;
        }
      }

      /* Only the field's own button: a select renders it itself, and its filter input may be empty. */
      ${c('root')}:has(${d('input', 'empty')}) > ${c('clear-button')} {
        display: none;
      }

      /* Marker text lives in CSS so it stays out of the accessibility tree and
         themes can swap the character. */
      ${c('required-marker')}::after {
        content: '*';
      }
      /* Forced colours paint the themes' transparent outline, which would make every field look focused. */
      @media (forced-colors: active) {
        ${c('root')}:not(:focus-within) {
          outline-style: none !important;
        }
      }
    `,
  },
});
