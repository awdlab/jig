import { createThemePart, css } from '@awdlab/jig-themes/api';
import { menuStyles as baseMenuStyles } from '@awdlab/jig-themes/base/menu';
import {
  animationTemplate,
  colorsTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/material/base';
import { menuControlTemplate } from '@awdlab/jig-themes/templates/menu';

export const menuStyles = createThemePart({
  controlTemplate: menuControlTemplate,
  base: baseMenuStyles,
  dependencies: [colorsTemplate, sizesTemplate, shadowTemplate, animationTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        background: ${v('color.background')};
        padding: ${v('size.padding.sm')} 0;
        border-radius: ${v('size.rounded.md')};
        border: 1px solid ${v('color.border')};
        box-shadow: ${v('shadow.lg')};
      }
      ${d('popover', 'content')} {
        border: none;
        padding: 0;
        min-width: 160px;
      }
      ${c('item')} {
        border-radius: ${v('size.rounded.sm')};
        padding: ${v('size.padding.md')} ${v('size.padding.xl')};
        background: transparent;
        color: ${v('color.text')};
        border: none;
        transition: background ${v('anim.time.fade')} ease;
        &:not(:disabled) {
          cursor: pointer;
          &:hover {
            background: color-mix(in srgb, ${v('color.primary.500')} 8%, transparent);
          }
          &:focus {
            outline: none;
            background: color-mix(in srgb, ${v('color.primary.500')} 12%, transparent);
          }
          &:focus-visible {
            outline: 2px solid ${v('color.primary.foreground')};
            outline-offset: -2px;
          }
          &:active {
            background: color-mix(in srgb, ${v('color.primary.500')} 12%, transparent);
          }
        }
        &:disabled {
          color: ${v('color.disabled.text')};
          background: transparent;
        }
      }
      ${c('item')}[aria-current='page'] {
        font-weight: 600;
      }
      ${c('item-opened')} {
        background: color-mix(in srgb, ${v('color.primary.500')} 12%, transparent);
      }
      ${c('icon-children')} {
        --icon-size: 8px;
        color: ${v('color.surface.500')};
      }
      ${c('separator')} {
        width: 100%;
        border: none;
        border-bottom: 1px solid ${v('color.border')};
        margin: ${v('size.padding.sm')} 0;
      }
    `,
  },
});
