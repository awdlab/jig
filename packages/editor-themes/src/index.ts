import { editorMaterialParts } from '@awdlab/jig-editor-themes/material';
import { editorNovaParts } from '@awdlab/jig-editor-themes/nova';
import { editorShadeParts } from '@awdlab/jig-editor-themes/shade';

import type { Theme, ThemePart } from '@awdlab/jig-themes';

export * from '@awdlab/jig-editor-themes/templates';
export * from '@awdlab/jig-editor-themes/shared';
export { editorBaseStyles } from '@awdlab/jig-editor-themes/base';
export { editorNovaParts, editorShadeParts, editorMaterialParts };

const BUILT_IN_PARTS: Record<string, readonly ThemePart[] | undefined> = {
  Nova: editorNovaParts,
  Shade: editorShadeParts,
  Material: editorMaterialParts,
};

/**
 * Adds the editor's theme parts to a theme. The built-in themes are matched by name; pass
 * `parts` for a custom theme, usually one of the built-in part lists or your own.
 *
 * @example provideJigControls({ theme: { preset: withEditor(nova) } })
 */
export function withEditor<T extends Theme>(theme: T, parts?: readonly ThemePart[]): T {
  const extra = parts ?? BUILT_IN_PARTS[theme.name];
  if (!extra) {
    throw new Error(
      `withEditor: no editor parts for theme "${theme.name}". Pass them explicitly, e.g. withEditor(theme, editorNovaParts).`
    );
  }
  const scopes = new Set(extra.map(part => part.scope));
  return {
    ...theme,
    parts: [...theme.parts.filter(part => !scopes.has(part.scope)), ...extra],
  } as T;
}
