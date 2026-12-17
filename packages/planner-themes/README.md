<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-planner-themes

**Theme parts for [@awdlab/jig-planner](https://www.npmjs.com/package/@awdlab/jig-planner).**

[![Planner docs](https://img.shields.io/badge/Planner%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/planner-theming)

</div>

Framework-free styles for the planner and its header, for the Nova, Shade, Material and base
themes of [@awdlab/jig-themes](https://www.npmjs.com/package/@awdlab/jig-themes). Importing the
package also registers the planner's scopes on `ThemeTemplate`, so `pt` pass-through stays typed.

## Install

```bash
pnpm add @awdlab/jig-themes @awdlab/jig-planner-themes
```

```ts
import { withPlanner } from '@awdlab/jig-planner-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withPlanner(nova) } });
```

For a custom theme, pass the parts it should use: `withPlanner(myTheme, plannerNovaParts)`. The
part lists are `plannerNovaParts`, `plannerShadeParts` and `plannerMaterialParts`.

## License

MIT © awdlab
