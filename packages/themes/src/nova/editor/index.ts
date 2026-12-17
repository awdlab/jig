import { createThemePart, css } from '@awdlab/jig-themes/api';
import {
  colorsTemplate,
  fieldInvalidRing,
  fieldRing,
  fontTemplate,
  ringTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { editorStyles as base, editorThemeCss } from '@awdlab/jig-themes/base/editor';
import { editorControlTemplate } from '@awdlab/jig-themes/templates/editor';

export const editorStyles = createThemePart({
  controlTemplate: editorControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, ringTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${editorThemeCss(c, d, {
        background: v('color.background'),
        text: v('color.text'),
        muted: v('color.surface.600'),
        line: v('color.border'),
        subtle: v('color.surface.50'),
        accent: v('color.primary.500'),
        accentText: v('color.primary.700'),
        danger: v('color.error.500'),
        ring: v('color.primary.500'),
        radius: v('size.rounded.md'),
        padSm: v('size.padding.sm'),
        padMd: v('size.padding.md'),
        padLg: v('size.padding.lg'),
        fontSm: v('font.size.sm'),
        fontMd: v('font.size.md'),
        weightSemibold: v('font.weight.semibold'),
      })}
      ${c('root')} {
        border-radius: ${v('size.rounded.lg')};
        &:hover {
          border-color: ${v('color.primary.500')};
        }
        &:focus-within {
          border-color: ${v('color.primary.500')};
          box-shadow: 0 0 0 3px ${fieldRing(v)};
        }
      }
      ${c('invalid')} {
        &,
        &:hover,
        &:focus-within {
          border-color: ${v('color.invalid.border')};
        }
        &:focus-within {
          box-shadow: 0 0 0 3px ${fieldInvalidRing(v)};
        }
      }
      ${c('readonly')}:not(${c('invalid')}), ${c('disabled')}:not(${c('invalid')}) {
        &:hover,
        &:focus-within {
          border-color: ${v('color.border')};
          box-shadow: none;
        }
      }
      ${d('toolbar')} ${d('tool')} {
        &[aria-pressed='true'],
        &[aria-pressed='true']:hover:not(:disabled) {
          background: ${v('color.primary.500')};
          color: ${v('color.primary.500-contrast')};
        }
      }
      ${c('editable')} li::marker {
        color: ${v('color.primary.500')};
      }
    `,
  },
});

/** The Nova editor parts; add them with `nova.with(novaEditor)`. */
export const novaEditor = [editorStyles];
