import 'temporal-polyfill/global';

import type { ApplicationRef } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { createAppConfig } from './app/app.config';
import {
  cleanPage,
  findLeftovers,
  rememberCleanPage,
  trackGlobalListeners,
  trackObservers,
} from './app/page-state';
import { RootComponent } from './app/root';

let app: ApplicationRef | undefined;

async function start({ search = '', dir }: { search?: string; dir?: 'rtl' } = {}): Promise<void> {
  stop();
  if (dir) document.documentElement.dir = dir;
  document.body.prepend(document.createElement('jig-root'));
  app = await bootstrapApplication(RootComponent, createAppConfig(new URLSearchParams(search)));
  await app.whenStable();
}

/** Destroys the app with all its services, so toasts, overlays, themes and storage go with it. */
function stop(): void {
  app?.destroy();
  app = undefined;
  document.querySelector('jig-root')?.remove();
  Reflect.deleteProperty(window, '__jig_test_wrapper');
}

const testHost = {
  start,
  /** Destroys the app and removes what the test added to the page; returns what it removed. */
  reset: (): string[] => {
    stop();
    return cleanPage();
  },
  /** Lists what {@link reset} could not undo. */
  findLeftovers,
  /** Runs the app once first: what Angular sets up a single time per page is not a leftover. */
  prepare: async (): Promise<void> => {
    await start();
    stop();
    cleanPage();
    rememberCleanPage();
  },
};
export type TestHost = typeof testHost;

trackGlobalListeners();
trackObservers();
(window as Window & { __jig_test_host?: TestHost }).__jig_test_host = testHost;

// Routes of their own, such as `/leaks`, are not driven by the test host.
if (location.pathname !== '/') {
  start(location.search ? { search: location.search } : {}).catch(err => console.error(err));
}
