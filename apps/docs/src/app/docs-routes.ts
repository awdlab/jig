import { ALL_DOCS_TABS } from './docs';
import { JigDocsMenu } from './frame/menu/menu';
import { JigDocsPageRenderer } from './utils/page/page-renderer/page-renderer';
import { JigDocsPageTabRenderer } from './utils/page/page-renderer/page-tab-renderer/page-tab-renderer';
import { safeRoutePath } from './utils/routing';

import type { JigDocsPage, JigDocsTab } from './utils/page/types';
import type { Route, Routes } from '@angular/router';

/**
 * Builds the leaf route for a single page. Groups are visual-only, so every
 * page routes directly under its {@link JigDocsTab} — `/{tab}/{page}`.
 */
function getPageRoute(page: JigDocsPage, tab: JigDocsTab, beta: boolean): Route {
  if (page.kind === 'tabs') {
    return {
      path: safeRoutePath(page.title),
      data: { page, tab, beta },
      component: JigDocsPageTabRenderer,
      children: page.tabs.map(t => ({
        path: t.default ? '' : safeRoutePath(t.title),
        data: { page, tab, beta },
        component: JigDocsPageTabRenderer, // Dummy: handled by parent, never used
      })),
    };
  } else if (page.kind === 'single') {
    return {
      path: safeRoutePath(page.title),
      component: JigDocsPageRenderer,
      data: { page, tab, beta },
    };
  } else if (page.kind === 'component') {
    // A page that renders itself — used where the content is not markdown
    // (e.g. the changelog, which is fetched at runtime).
    return {
      path: safeRoutePath(page.title),
      component: page.component,
      data: { page, tab, beta },
    };
  }
  throw new Error(`Unroutable page kind: ${(page as { kind: string }).kind}`);
}

function getTabRoutes(tabs: JigDocsTab[]): Routes {
  return tabs.map(tab => {
    const pages = tab.groups.flatMap(group => group.pages);
    return <Route>{
      path: safeRoutePath(tab.title),
      children: [
        ...tab.groups.flatMap(group =>
          group.pages.map(page => getPageRoute(page, tab, !!(group.beta || page.beta)))
        ),
        {
          path: '',
          pathMatch: 'full',
          redirectTo: safeRoutePath(pages[0]?.title || ''),
        },
      ],
    };
  });
}

/**
 * The docs menu + all guide/component pages, split into a lazily loaded chunk.
 *
 * These routes pull in `ALL_DOCS_TABS`, which statically imports every page's
 * demos and playgrounds (and therefore most of `@awdlab/jig`). Keeping
 * them behind `loadChildren` from {@link routes} keeps that whole graph out of
 * the initial bundle — it loads on the first navigation into the docs, not on
 * the landing page.
 */
export const docsChildRoutes: Routes = [
  {
    path: '',
    component: JigDocsMenu,
    children: [
      ...getTabRoutes(ALL_DOCS_TABS),
      // The planner's docs used to be a tab of their own; keep old links alive.
      {
        path: 'planner',
        children: [
          {
            path: '**',
            redirectTo: ({ url }) => `/complex-controls/${url.map(s => s.path).join('/')}`,
          },
        ],
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: safeRoutePath(ALL_DOCS_TABS[0]?.title || ''),
      },
      // Anything else under the docs shell: render the 404 in place, so the
      // sidebar, search and theme picker stay available.
      {
        path: '**',
        loadComponent: () => import('./not-found/not-found').then(m => m.JigDocsNotFound),
      },
    ],
  },
];
