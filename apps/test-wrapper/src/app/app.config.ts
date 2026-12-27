import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideCheckNoChangesConfig,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { customizeKinds } from '@awdlab/jig/api';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { withSnackbars } from '@awdlab/jig/snackbar';
import { withToasts } from '@awdlab/jig/toast';
import { nova } from '@awdlab/jig/themes/nova';
import { novaChart } from '@awdlab/jig/themes/nova/chart';
import { novaEditor } from '@awdlab/jig/themes/nova/editor';
import { novaPlanner } from '@awdlab/jig/themes/nova/planner';

import { App } from './app';
import { LeakTestComponent } from './leak-test';

const NOVA = nova.with(novaPlanner, novaEditor, novaChart);

const APP_KINDS = customizeKinds(NOVA, {
  button: { remove: ['primary'], add: ['fancy'] },
} as const);

export function createAppConfig(params: URLSearchParams): ApplicationConfig {
  // Tests run without animations for determinism; `?animations` keeps them for motion assertions.
  const animationsEnabled = params.has('animations');
  // `?kinds=custom` starts the app with a customized kind list instead of the stock one.
  const customKindsEnabled = params.get('kinds') === 'custom';
  return {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideZonelessChangeDetection(),
      provideJigControls(
        {
          theme: { preset: NOVA, kinds: customKindsEnabled ? APP_KINDS : null },
          disableAnimations: !animationsEnabled,
        },
        withToasts(),
        withSnackbars(),
        withDefaultIcons()
      ),
      provideRouter([
        { path: '', pathMatch: 'full', component: App },
        { path: 'leaks', component: LeakTestComponent },
      ]),
      provideCheckNoChangesConfig({ exhaustive: true }),
    ],
  };
}
