import { autoContrast, createThemePart, css } from '@awdlab/jig-themes/api';
import {
  avatarGroupStyles as baseAvatarGroupStyles,
  avatarStyles as baseAvatarStyles,
} from '@awdlab/jig-themes/base/avatar';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import {
  avatarControlTemplate,
  avatarGroupControlTemplate,
} from '@awdlab/jig-themes/templates/avatar';

export const avatarStyles = createThemePart({
  controlTemplate: avatarControlTemplate,
  base: baseAvatarStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        /* MD3 avatars default to a neutral surface fill (not primary) unless a
           caller sets a deterministic per-user --jig-avatar-color at runtime. */
        --avatar-bg: var(--jig-avatar-color, ${v('color.surface.200')});
        border-radius: ${v('size.rounded.full')};
        &:not(:has(${c('image')})) {
          background-color: var(--avatar-bg);
        }
      }
      ${c('initials')} {
        /* Adapts to a custom --jig-avatar-color at runtime; pure-CSS since it can't be precomputed. */
        color: ${autoContrast('var(--avatar-bg)')};
        font-weight: ${v('font.weight.semibold')};
      }
    `,
  },
});

export const avatarGroupStyles = createThemePart({
  controlTemplate: avatarGroupControlTemplate,
  base: baseAvatarGroupStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        display: flex;
      }
      ${c('root')} ${d('avatar', 'root')} {
        --border-width: 3px;
        border: var(--border-width) solid ${v('color.background')};
        /* :*-of-type so runtime-injected siblings (e.g. tooltip anchors) don't shift the stack. */
        &:not(:first-of-type) {
          /* Overlap scales with avatar size (half-overlap) so small stacks don't clump.
             At the 48px default this equals the former -1.5rem. */
          margin-inline-start: calc(var(--jig-avatar-size, 48px) * -0.5);
        }
        &:first-of-type {
          margin-inline-start: calc(-1 * var(--border-width));
        }
        &:last-of-type {
          margin-inline-end: calc(-1 * var(--border-width));
        }
      }
    `,
  },
});
