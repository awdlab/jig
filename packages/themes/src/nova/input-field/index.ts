import { createThemePart, css } from '@awdlab/jig-themes/api';
import { inputFieldStyles as baseInputFieldStyles } from '@awdlab/jig-themes/base/input-field';
import {
  animationTemplate,
  colorsTemplate,
  fieldInvalidRing,
  fieldNeutralRing,
  fieldRing,
  fontTemplate,
  ringTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { inputFieldControlTemplate } from '@awdlab/jig-themes/templates/input-field';

export const inputFieldStyles = createThemePart({
  controlTemplate: inputFieldControlTemplate,
  base: baseInputFieldStyles,
  dependencies: [colorsTemplate, sizesTemplate, animationTemplate, fontTemplate, ringTemplate],
  root: {
    css: ({ v, c, d }) => {
      // Float when the field is focused or its projected control reports content.
      // The `filled` class is set component-side from the control's `empty` signal,
      // so this works for select/calendar/mask-input, not just native inputs.
      function getFloating(klass: string) {
        return `${klass}:focus-within,
          ${klass}${c('filled')}`;
      }

      return css`
        ${c('root')} {
          border-radius: ${v('size.rounded.md')};
          border-color: ${v('color.border')};
          border-width: 1px;
          border-style: solid;
          /* Published for the base theme, which hands this padding to the projected input. */
          --fieldPadY: ${v('size.padding.sm')};
          --fieldPadX: ${v('size.padding.lg')};
          padding: var(--fieldPadY) var(--fieldPadX);
          background: ${v('color.surface.50')};
          color: ${v('color.text')};
          transition:
            border-color ${v('anim.time.snappyFade')} ease,
            color ${v('anim.time.snappyFade')} ease,
            outline-color ${v('anim.time.snappyFade')} ease;
          outline-color: transparent;
          outline-width: 3px;
          outline-style: solid;
          outline-offset: 0;
          /** The shared control height as a floor; content (textarea, chips) still grows it.
              Must be min-height — height: max(..., fit-content) is invalid CSS and gets dropped. */
          --baseHeight: ${v('size.height.control')};
          min-height: var(--baseHeight);

          /* regular */
          &:hover {
            border-color: ${v('color.primary.500')};
          }
          &:focus-within {
            border-color: ${v('color.primary.500')};
            outline-color: ${fieldRing(v)};
          }
        }

        /* disabled */
        ${c('disabled')}, ${c('root')}:has(${d('input', 'root')}:disabled), ${c(
          'root'
        )}:has([role='combobox'][disabled]), :disabled ${c('root')},
        ${c('root')}:has(${d('input', 'root')}[disabled]),
        ${c('root')}:has(${d('mask', 'disabled')}) {
          background: ${v('color.disabled.background')};
          border-color: ${v('color.disabled.border')};
          color: ${v('color.disabled.text')};
          &:hover {
            border-color: ${v('color.disabled.border')};
          }
          /* The root carries tabindex="-1", so a click focuses it even when the
             input is disabled — keep the ring fully transparent so nothing fades
             in or out. */
          &:focus-within {
            border-color: ${v('color.disabled.border')};
            outline-color: transparent;
          }
          /* invalid & disabled — red border stays, but no focus ring. */
          &${c('invalid')} {
            border-color: ${v('color.invalid.border')};
            &:hover {
              border-color: ${v('color.invalid.border')};
            }
            &:focus-within {
              border-color: ${v('color.invalid.border')};
              outline-color: transparent;
            }
          }
        }

        /* read-only — :read-only also matches disabled inputs, so every branch
           excludes them: the disabled rules must not be overridden here. */
        ${c('readonly')}:not(${c('disabled')}), ${c('root')}:has(${d(
          'input',
          'root'
        )}:read-only:not(:disabled)), ${c('root')}:has([aria-readonly='true']:not([disabled])) {
          border-color: ${v('color.disabled.border')};
          &:hover {
            border-color: ${v('color.disabled.border')};
          }
          &:focus-within {
            border-color: ${v('color.disabled.border')};
            outline-color: ${fieldNeutralRing(v)};
          }
          /* invalid & read-only */
          &${c('invalid')} {
            border-color: ${v('color.invalid.border')};
            &:hover {
              border-color: ${v('color.invalid.border')};
            }
            &:focus-within {
              border-color: ${v('color.invalid.border')};
              outline-color: ${fieldInvalidRing(v)};
            }
          }
        }

        /* invalid — the field carries its projected control's gated invalid state. */
        ${c('invalid')} {
          border-color: ${v('color.invalid.border')};
          &:hover {
            border-color: ${v('color.invalid.border')};
          }
          &:focus-within {
            border-color: ${v('color.invalid.border')};
            outline-color: ${fieldInvalidRing(v)};
          }
        }

        ${c('clear-button')} {
          font-size: calc(1em * 0.9);
          color: ${v('color.surface.600')};
          &:hover {
            color: ${v('color.surface.700')};
          }
        }

        /* Label Styles */
        ${c('label')} {
          color: ${v('color.surface.700')};
          font-size: ${v('font.size.sm')};
          font-weight: ${v('font.weight.medium')};

          max-width: 100%;
          white-space: pre;
          overflow: hidden;
          text-overflow: ellipsis;

          transition-duration: ${v('anim.time.fade')};
          transition-timing-function: ${v('anim.ease.fade')};
        }

        ${c('required-marker')}::after {
          content: '*';
          margin-inline-start: 0.15em;
          color: ${v('color.invalid.border')};
        }

        /* Label over */
        ${c('label-kind-over')}, ${c('label-kind-floatOver')} {
          position: relative;
          ${c('label')} {
            position: absolute;
            top: 0;
            transform: translateY(-100%);
            inset-inline-start: 0;
            padding: 0 ${v('size.padding.md')};
            transition-property: top, transform, font-size;
          }
        }
        /* float: not floating */
        ${c('label-kind-floatOver')}:not(${getFloating(c('label-kind-floatOver'))}) {
          ${c('label')} {
            font-size: 1rem;
            pointer-events: none;
            top: 50%;
            transform: translateY(-50%);
          }
        }

        /* Label in */
        ${c('label-kind-in')}, ${c('label-kind-floatIn')} {
          position: relative;
          ${c('root')} {
            /* Published for the base theme, so the input claims the label strip too. */
            --fieldPadTop: 1.2rem;
            padding-top: var(--fieldPadTop);
            min-height: calc(var(--baseHeight) + 1.2rem);
          }
          ${c('label')} {
            position: absolute;
            padding: ${v('size.padding.sm')} ${v('size.padding.md')};
            transform: translateY(0);
            top: 0;
            transition-property: top, transform, font-size;
          }
        }
        /* float: not floating */
        ${c('label-kind-floatIn')}:not(${getFloating(c('label-kind-floatIn'))}) {
          ${c('label')} {
            font-size: 1rem;
            pointer-events: none;
            top: 50%;
            transform: translateY(-50%);
          }
        }

        /* Label on */
        ${c('label-kind-on')}, ${c('label-kind-floatOn')} {
          position: relative;
          ${c('label')} {
            position: absolute;
            padding: ${v('size.padding.sm')} 4px;
            top: 0;
            inset-inline-start: ${v('size.padding.lg')};
            max-width: calc(100% - ${v('size.padding.lg')} * 2);
            transform: translateY(-55%);
            transition-property: top, left, font-size, transform, padding;

            &:before {
              content: '';
              z-index: -1;
              position: absolute;
              top: 50%;
              transform: translateY(-50%) scale(1);
              inset-inline-start: 0;
              width: 100%;
              height: 6px;
              background: ${v('color.surface.50')};
              transition: transform ${v('anim.time.fade')} ${v('anim.ease.fade')};
            }
          }
        }
        /* float: not floating */
        ${c('label-kind-floatOn')}:not(${getFloating(c('label-kind-floatOn'))}) {
          ${c('label')} {
            font-size: 1rem;
            pointer-events: none;
            padding: 0 ${v('size.padding.md')};
            inset-inline-start: 0;
            transform: translateY(-50%);
            top: 50%;
            &:before {
              transform: translateY(-50%) scale(0);
            }
          }
        }

        /* Label hidden */
        ${c('label-kind-hidden')} ${c('label')} {
          display: none;
        }
      `;
    },
  },
});
