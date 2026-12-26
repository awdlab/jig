import { createThemePart, css } from '@awdlab/jig-themes/api';
import { accordionPanelStyles as baseAccordionPanelStyles } from '@awdlab/jig-themes/base/accordion-panel';
import {
  animationTemplate,
  colorsTemplate,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/material/base';
import { accordionPanelControlTemplate } from '@awdlab/jig-themes/templates/accordion-panel';

export const accordionPanelStyles = createThemePart({
  controlTemplate: accordionPanelControlTemplate,
  base: baseAccordionPanelStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, animationTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        --icon-size: 14px;
        &:not(:last-child) {
          border-bottom: 1px solid ${v('color.border')};
        }
      }
      ${c('content-expander')} {
        color: ${v('color.text')};
        transition: grid-template-rows ${v('anim.time.fade')} ease-in-out;
      }
      ${c('content')} {
        jig-defer {
          padding-top: 0;
          padding-bottom: ${v('size.padding.md')};
          padding-inline-start: ${v('size.padding.xl')};
          padding-inline-end: ${v('size.padding.xl')};
        }
      }
      ${c('header')} {
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        user-select: none;
        transition: background ${v('anim.time.fade')} ease-in-out;
        jig-icon {
          color: ${v('color.surface.500')};
          margin: 0 ${v('size.padding.md')};
          transition: color ${v('anim.time.fade')} ease-in-out;
        }
        &:hover {
          background: color-mix(in srgb, ${v('color.text')} 8%, transparent);
          ${c('header-text')} {
            color: ${v('color.text')};
          }
          jig-icon {
            color: ${v('color.surface.600')};
          }
        }
        &:focus-visible {
          outline: none;
          background: color-mix(in srgb, ${v('color.text')} 12%, transparent);
          ${c('header-text')} {
            color: ${v('color.text')};
          }
          jig-icon {
            color: ${v('color.text')};
          }
        }
      }
      ${c('header-disabled')}, ${c('header-disabled')}:hover {
        cursor: default;
        ${c('header-text')} {
          color: ${v('color.surface.300')};
        }
        jig-icon {
          color: ${v('color.surface.300')};
        }
      }
      ${c('header-text')} {
        padding: ${v('size.padding.md')} ${v('size.padding.xl')};
        font-weight: ${v('font.weight.medium')};
        /* MD expansion-panel title is on-surface (near-black), not grey */
        color: ${v('color.text')};
        transition: color ${v('anim.time.fade')} ease-in-out;
      }
    `,
  },
});
