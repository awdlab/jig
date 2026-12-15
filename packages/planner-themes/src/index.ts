import { plannerMaterialParts } from '@awdlab/jig-planner-themes/material';
import { plannerNovaParts } from '@awdlab/jig-planner-themes/nova';
import { plannerShadeParts } from '@awdlab/jig-planner-themes/shade';

import type { Theme, ThemePart } from '@awdlab/jig-themes';

export * from '@awdlab/jig-planner-themes/templates';
export * from '@awdlab/jig-planner-themes/shared';
export { plannerBaseStyles } from '@awdlab/jig-planner-themes/base';
export { plannerNovaParts, plannerShadeParts, plannerMaterialParts };

const BUILT_IN_PARTS: Record<string, readonly ThemePart[] | undefined> = {
  Nova: plannerNovaParts,
  Shade: plannerShadeParts,
  Material: plannerMaterialParts,
};

/**
 * Adds the planner's theme parts to a theme. The built-in themes are matched by name; pass
 * `parts` for a custom theme, usually one of the built-in part lists or your own.
 *
 * @example provideJigControls({ theme: { preset: withPlanner(nova) } })
 */
export function withPlanner<T extends Theme>(theme: T, parts?: readonly ThemePart[]): T {
  const extra = parts ?? BUILT_IN_PARTS[theme.name];
  if (!extra) {
    throw new Error(
      `withPlanner: no planner parts for theme "${theme.name}". Pass them explicitly, e.g. withPlanner(theme, plannerNovaParts).`
    );
  }
  const scopes = new Set(extra.map(part => part.scope));
  return {
    ...theme,
    parts: [...theme.parts.filter(part => !scopes.has(part.scope)), ...extra],
  } as T;
}
