import { createThemePart, css } from '@awdlab/jig-themes/api';
import { boardStyles as baseBoardStyles } from '@awdlab/jig-themes/base/board';
import {
  animationTemplate,
  colorsTemplate,
  focusRing,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/material/base';
import { boardControlTemplate } from '@awdlab/jig-themes/templates/board';

export const boardStyles = createThemePart({
  controlTemplate: boardControlTemplate,
  base: baseBoardStyles,
  dependencies: [animationTemplate, colorsTemplate, fontTemplate, shadowTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('board')} {
        --board-gap: ${v('size.padding.lg')};
        --board-column-width: 18rem;
        font-size: ${v('font.size.sm')};
        color: ${v('color.text')};
        overscroll-behavior-x: contain;
        &[data-dragging] {
          scroll-snap-type: none;
        }
        @media (max-width: 640px) {
          --board-column-width: 85%;
          scroll-snap-type: x mandatory;
        }
      }
      ${c('column')} {
        background: ${v('color.surface.100')};
        border-radius: ${v('size.rounded.lg')};
        outline: 2px solid transparent;
        outline-offset: -2px;
        @media (max-width: 640px) {
          scroll-snap-align: start;
        }
        &[data-drop-target] {
          background: color-mix(in srgb, ${v('color.primary.500')} 12%, ${v('color.surface.100')});
          outline-color: ${v('color.primary.500')};
        }
        &[data-over-limit] {
          outline-color: ${v('color.error.500')};
        }
        &[data-dragging] {
          opacity: 0.5;
        }
      }
      ${c('column-header')} {
        gap: ${v('size.padding.md')};
        padding: ${v('size.padding.lg')} ${v('size.padding.lg')} ${v('size.padding.md')};
        font-size: ${v('font.size.md')};
        font-weight: ${v('font.weight.medium')};
        &[data-movable]:hover {
          background: color-mix(in srgb, ${v('color.text')} 8%, transparent);
          border-radius: ${v('size.rounded.lg')} ${v('size.rounded.lg')} 0 0;
        }
      }
      ${c('column-handle')} {
        margin-inline-start: calc(${v('size.padding.sm')} * -1);
        border-radius: ${v('size.rounded.full')};
        color: ${v('color.surface.700')};
        &:hover {
          background: color-mix(in srgb, ${v('color.text')} 8%, transparent);
        }
        &:focus-visible {
          ${focusRing(v)}
        }
      }
      ${c('column')}[data-grabbed] {
        box-shadow: ${v('shadow.lg')};
        ${focusRing(v)}
      }
      ${c('column-title')} {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      ${c('column-count')} {
        flex: none;
        min-width: 1.5rem;
        padding: 0 ${v('size.padding.md')};
        border-radius: ${v('size.rounded.full')};
        background: ${v('color.surface.200')};
        color: ${v('color.surface.700')};
        font-size: ${v('font.size.xs')};
        font-weight: ${v('font.weight.medium')};
        text-align: center;
        line-height: 1.5rem;
      }
      ${c('column')}[data-over-limit] ${c('column-count')} {
        background: ${v('color.error.500')};
        color: ${v('color.error.500-contrast')};
      }
      ${c('column-body')} {
        padding: 3px ${v('size.padding.md')} ${v('size.padding.sm')};
      }
      ${c('show-more')} {
        margin: 0 ${v('size.padding.md')} ${v('size.padding.sm')};
      }
      ${c('column-footer')} {
        padding: 0 ${v('size.padding.md')} ${v('size.padding.md')};
      }
      ${c('card')}, ${c('ghost')}[data-kind='card'] {
        padding: ${v('size.padding.lg')};
        background: ${v('color.background')};
        border-radius: ${v('size.rounded.lg')};
        box-shadow: ${v('shadow.sm')};
        color: ${v('color.text')};
      }
      ${c('card')} {
        transition: box-shadow ${v('anim.time.fade')} ease;
        &:hover {
          box-shadow: ${v('shadow.md')};
        }
        &:focus-visible {
          ${focusRing(v)}
        }
        &[data-dragging] {
          opacity: 0.4;
          box-shadow: none;
        }
        &[data-grabbed] {
          box-shadow: ${v('shadow.lg')};
          ${focusRing(v)}
        }
      }
      ${c('board')}[data-readonly] ${c('card')} {
        cursor: pointer;
      }
      ${c('drop-indicator')} {
        color: ${v('color.primary.500')};
        &::after {
          border-radius: ${v('size.rounded.full')};
        }
      }
      ${c('ghost')} {
        opacity: 0.95;
        cursor: grabbing;
        box-shadow: ${v('shadow.xl')};
        &[data-kind='column'] {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: ${v('size.padding.md')};
          padding: ${v('size.padding.lg')};
          background: ${v('color.surface.100')};
          border-radius: ${v('size.rounded.lg')};
          font-weight: ${v('font.weight.medium')};
        }
      }
      ${c('add-card')}, ${c('add-column')} {
        display: block;
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        background: transparent;
        border: none;
        border-radius: ${v('size.rounded.lg')};
        color: ${v('color.primary.500')};
        font: inherit;
        font-weight: ${v('font.weight.medium')};
        text-align: start;
        cursor: pointer;
        &:hover {
          background: color-mix(in srgb, ${v('color.primary.500')} 8%, transparent);
        }
        &:focus-visible {
          ${focusRing(v)}
        }
      }
      ${c('add-card')} {
        margin: 0 ${v('size.padding.md')} ${v('size.padding.md')};
      }
      ${c('add-column')} {
        flex: 0 0 var(--board-column-width);
        align-self: flex-start;
      }
    `,
  },
});
