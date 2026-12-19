import { createThemePart, css } from '@awdlab/jig-themes/api';
import { baseStyles } from '@awdlab/jig-themes/base';
import {
  animationTemplate,
  colorsTemplate,
  controlRing,
  fontTemplate,
  ringTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { boardControlTemplate } from '@awdlab/jig-themes/templates/board';

export const boardStyles = createThemePart({
  controlTemplate: boardControlTemplate,
  base: baseStyles.board,
  dependencies: [
    colorsTemplate,
    sizesTemplate,
    fontTemplate,
    shadowTemplate,
    ringTemplate,
    animationTemplate,
  ],
  root: {
    css: ({ v, c }) => css`
      ${c('board')} {
        --board-gap: ${v('size.padding.lg')};
        --board-column-width: 18rem;
        font-size: ${v('font.size.sm')};
        color: ${v('color.text')};
        overscroll-behavior-x: contain;
        /* Snapping fights the programmatic auto-scroll, so it is off while a drag is active. */
        &[data-dragging] {
          scroll-snap-type: none;
        }
        @media (max-width: 640px) {
          --board-gap: ${v('size.padding.md')};
          --board-column-width: 85%;
          scroll-snap-type: x mandatory;
          scroll-padding-inline: ${v('size.padding.md')};
        }
      }
      ${c('column')} {
        background: ${v('color.surface.50')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.lg')};
        transition:
          border-color ${v('anim.time.snappyFade')} ease,
          background ${v('anim.time.snappyFade')} ease;
        @media (max-width: 640px) {
          scroll-snap-align: start;
        }
        &[data-drop-target] {
          border-color: ${v('color.primary.400')};
          background: color-mix(in oklab, ${v('color.primary.500')} 6%, ${v('color.surface.50')});
        }
        &[data-over-limit] {
          border-color: color-mix(in oklab, ${v('color.error.500')} 55%, ${v('color.border')});
        }
        &[data-dragging] {
          opacity: 0.5;
        }
      }
      ${c('column-header')} {
        gap: ${v('size.padding.md')};
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        font-weight: ${v('font.weight.semibold')};
        border-radius: ${v('size.rounded.lg')} ${v('size.rounded.lg')} 0 0;
        &[data-movable]:hover {
          background: ${v('color.surface.100')};
        }
        @media (max-width: 640px) {
          padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        }
      }
      ${c('column-handle')} {
        margin-inline-start: calc(${v('size.padding.sm')} * -1);
        border-radius: ${v('size.rounded.md')};
        color: ${v('color.surface.600')};
        transition: background ${v('anim.time.snappyFade')} ease;
        &:hover {
          background: ${v('color.surface.200')};
          color: ${v('color.text')};
        }
        &:focus-visible {
          outline: 3px solid ${controlRing(v)};
          outline-offset: 0;
        }
      }
      ${c('column')}[data-grabbed] {
        border-color: ${v('color.primary.500')};
        box-shadow:
          0 0 0 3px ${controlRing(v)},
          ${v('shadow.lg')};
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
        padding: 0 ${v('size.padding.md')};
        border-radius: ${v('size.rounded.full')};
        background: ${v('color.surface.200')};
        color: ${v('color.surface.700')};
        font-size: ${v('font.size.xs')};
        font-weight: ${v('font.weight.medium')};
        font-variant-numeric: tabular-nums;
        line-height: 1.5;
      }
      ${c('column')}[data-over-limit] ${c('column-count')} {
        background: color-mix(in oklab, ${v('color.error.500')} 16%, transparent);
        color: ${v('color.error.700')};
        font-weight: ${v('font.weight.bold')};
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
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        background: ${v('color.background')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.md')};
        box-shadow: ${v('shadow.sm')};
        color: ${v('color.text')};
        @media (max-width: 640px) {
          padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        }
      }
      ${c('card')} {
        transition:
          border-color ${v('anim.time.snappyFade')} ease,
          box-shadow ${v('anim.time.snappyFade')} ease;
        &:hover {
          border-color: ${v('color.surface.300')};
          box-shadow: ${v('shadow.md')};
        }
        &:focus-visible {
          outline: 3px solid ${controlRing(v)};
          outline-offset: 0;
        }
        &[data-dragging] {
          opacity: 0.35;
          border-style: dashed;
          box-shadow: none;
        }
        &[data-grabbed] {
          border-color: ${v('color.primary.500')};
          box-shadow:
            0 0 0 3px ${controlRing(v)},
            ${v('shadow.lg')};
        }
      }
      ${c('board')}[data-readonly] ${c('card')} {
        cursor: pointer;
      }
      ${c('drop-indicator')} {
        color: ${v('color.primary.500')};
        &::after {
          border-radius: ${v('size.rounded.full')};
          box-shadow: 0 0 0 2px ${controlRing(v)};
        }
      }
      ${c('ghost')} {
        opacity: 0.95;
        cursor: grabbing;
        box-shadow: ${v('shadow.xl')};
        transform: rotate(1.5deg);
        &[data-kind='column'] {
          background: ${v('color.surface.50')};
          border: 1px solid ${v('color.primary.400')};
          border-radius: ${v('size.rounded.lg')};
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: ${v('size.padding.md')};
          padding: ${v('size.padding.md')} ${v('size.padding.lg')};
          font-weight: ${v('font.weight.semibold')};
        }
      }
      ${c('add-card')}, ${c('add-column')} {
        display: block;
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        background: transparent;
        border: 1px dashed ${v('color.border')};
        border-radius: ${v('size.rounded.md')};
        color: ${v('color.surface.600')};
        font: inherit;
        text-align: start;
        cursor: pointer;
        transition:
          background ${v('anim.time.snappyFade')} ease,
          color ${v('anim.time.snappyFade')} ease;
        &:hover {
          background: ${v('color.surface.100')};
          color: ${v('color.text')};
        }
        &:focus-visible {
          outline: 3px solid ${controlRing(v)};
          outline-offset: 0;
        }
      }
      ${c('add-card')} {
        margin: 0 ${v('size.padding.md')} ${v('size.padding.md')};
      }
      ${c('add-column')} {
        flex: 0 0 var(--board-column-width);
        align-self: flex-start;
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        border-radius: ${v('size.rounded.lg')};
      }
      @media (prefers-reduced-motion: reduce) {
        ${c('column')}, ${c('card')}, ${c('add-card')}, ${c('add-column')}, ${c('column-handle')} {
          transition: none;
        }
        ${c('ghost')} {
          transform: none;
        }
      }
    `,
  },
});
