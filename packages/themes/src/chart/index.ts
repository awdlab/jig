import { chartMaterialParts } from '@awdlab/jig-themes/chart/material';
import { chartNovaParts } from '@awdlab/jig-themes/chart/nova';
import { chartShadeParts } from '@awdlab/jig-themes/chart/shade';

import type { Theme, ThemePart } from '@awdlab/jig-themes';

export * from '@awdlab/jig-themes/chart/templates';
export * from '@awdlab/jig-themes/chart/shared';
export { chartBaseStyles } from '@awdlab/jig-themes/chart/base';
export { chartNovaParts, chartShadeParts, chartMaterialParts };

const BUILT_IN_PARTS: Record<string, readonly ThemePart[] | undefined> = {
  Nova: chartNovaParts,
  Shade: chartShadeParts,
  Material: chartMaterialParts,
};

/**
 * Adds the chart's theme parts to a theme. The built-in themes are matched by name; pass
 * `parts` for a custom theme, usually one of the built-in part lists or your own.
 *
 * @example provideJigControls({ theme: { preset: withChart(nova) } })
 */
export function withChart<T extends Theme>(theme: T, parts?: readonly ThemePart[]): T {
  const extra = parts ?? BUILT_IN_PARTS[theme.name];
  if (!extra) {
    throw new Error(
      `withChart: no chart parts for theme "${theme.name}". Pass them explicitly, e.g. withChart(theme, chartNovaParts).`
    );
  }
  const scopes = new Set(extra.map(part => part.scope));
  return {
    ...theme,
    parts: [...theme.parts.filter(part => !scopes.has(part.scope)), ...extra],
  } as T;
}
