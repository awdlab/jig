import { expect, it } from 'vitest';
import { themeReexports } from './theme-reexports.ts';

it('maps explicit exports, wildcard dirs and custom-types', () => {
  const stubs = themeReexports(
    {
      '.': {},
      './nova': {},
      './nova/untyped': {},
      './planner': {},
      './package.json': '',
      './*': {},
    },
    ['', 'nova', 'planner', 'templates/avatar', 'planner/templates/planner']
  );
  expect(stubs).toEqual([
    { dir: 'custom-types', target: '@awdlab/jig-custom-types' },
    { dir: 'themes', target: '@awdlab/jig-themes' },
    { dir: 'themes/nova', target: '@awdlab/jig-themes/nova' },
    { dir: 'themes/nova/untyped', target: '@awdlab/jig-themes/nova/untyped' },
    { dir: 'themes/planner', target: '@awdlab/jig-themes/planner' },
    {
      dir: 'themes/planner/templates/planner',
      target: '@awdlab/jig-themes/planner/templates/planner',
    },
    { dir: 'themes/templates/avatar', target: '@awdlab/jig-themes/templates/avatar' },
  ]);
});
