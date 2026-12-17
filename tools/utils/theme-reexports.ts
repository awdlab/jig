/** One re-export stub: `dir` is relative to the jig dist root, `target` the module it re-exports. */
export type ReexportStub = { dir: string; target: string };

/**
 * Every public subpath of jig-themes, plus custom-types, as stubs for `@awdlab/jig/themes/*`.
 * `themesDistDirs` are the dist directories holding an `index.js`, relative to dist (`''` for the root).
 */
export function themeReexports(
  themesExports: Record<string, unknown>,
  themesDistDirs: readonly string[]
): ReexportStub[] {
  const explicit = Object.keys(themesExports)
    .filter(key => key !== './package.json' && key !== './*')
    .map(key => key.replace(/^\.\/?/, ''));
  const subpaths = new Set([...explicit, ...themesDistDirs]);
  const stubs = [...subpaths].map(sub => ({
    dir: sub ? `themes/${sub}` : 'themes',
    target: sub ? `@awdlab/jig-themes/${sub}` : '@awdlab/jig-themes',
  }));
  stubs.push({ dir: 'custom-types', target: '@awdlab/jig-custom-types' });
  return stubs.sort((a, b) => a.dir.localeCompare(b.dir));
}
