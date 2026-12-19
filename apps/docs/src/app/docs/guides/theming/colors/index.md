The nova and material themes expose **eight semantic color families**, each rendered as a
ramp of **eleven tones** from `50` (lightest) to `950` (darkest). Every tone is a CSS custom
property you can use anywhere:

```
--jig-color-<family>-<shade>     e.g. --jig-color-primary-500
```

The families are `surface`, `primary`, `secondary`, `accent`, `info`, `success`,
`warning`, and `error`. `surface` is the neutral/grey family used for backgrounds,
borders, and text; the rest are accent hues.

The shade theme is slot-based instead: it defines `surface`, `primary`, `secondary`,
`muted`, `accent`, and `destructive`, and offers `surface` / `primary` / `destructive` as
`color` values. It emits the numeric ramp too, so token references keep resolving.

{{ component: JigThemeColorsDemo }}

### Contrast companions

Alongside each tone the theme precomputes a WCAG-checked **contrast** color — the
foreground that reads best on that tone:

```
--jig-color-<family>-<shade>-contrast    e.g. --jig-color-primary-500-contrast
```

Use the pair together — fill with a tone, text with its `-contrast` — and text stays
legible in both light and dark mode.

### Standalone tokens

Beyond the ramps there are a few global color tokens: `--jig-color-background`,
`--jig-color-text`, and `--jig-color-border`, plus grouped `disabled` and `invalid`
tokens for shared states.

### Dark mode reverses the ramp

In dark mode nova and material **reverse each family's ramp** — `50` and `950` swap, `100` and
`900` swap, and so on — so the same token name self-adjusts to the scheme without you
changing anything. The **`500` tone is the fixed point**: it sits at the exact center of
the ramp and renders identically in light and dark. Reach for `500` when a color must look
the same in both schemes (this is exactly how the `invalid`/error accent stays stable).

### A lighter dark scheme

nova's dark scheme mirrors its light ramp, so the low tones sit close to black: the
background is at 2.5% lightness, `surface-50` at 5%, `surface-100` at 10% and the border
(`surface-200`) at 20%. Each tone is the family's `500` with a different lightness, so a
lighter scheme re-points the low tones with a higher one, keeping the hue. Put the rules
under `:root.dark` in your own stylesheet. The theme CSS lives in a cascade layer, so these
unlayered rules win without extra specificity:

```css
:root.dark {
  --jig-color-background: hsl(from var(--jig-color-surface-500) h s 13);
  --jig-color-surface-50: hsl(from var(--jig-color-surface-500) h s 16);
  --jig-color-surface-100: hsl(from var(--jig-color-surface-500) h s 20);
  --jig-color-surface-200: hsl(from var(--jig-color-surface-500) h s 27);
  --jig-color-border: var(--jig-color-surface-200);

  /* Tints behind tags and selection */
  --jig-color-primary-50: hsl(from var(--jig-color-primary-500) h s 17);
  --jig-color-primary-100: hsl(from var(--jig-color-primary-500) h s 22);
}
```

Repeat the two tint lines for each accent family you use (`secondary`, `accent`,
`success`, …). The `-contrast` tokens point at `--jig-color-text` and
`--jig-color-background`, so they follow the new background; check that text on your
tints still reads well. For a scheme that differs further, build a theme on `base`
instead — see [Authoring a Theme](/guides/authoring-a-theme).

See [Dark Mode](/guides/dark-mode) for how the scheme is switched, and
[Kinds & Colors](/guides/kinds-colors) for how a control picks which family to paint with.
