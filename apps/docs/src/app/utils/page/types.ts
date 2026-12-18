import type { Type } from '@angular/core';

export type JigDocsMdSection = {
  mdFile: string;
  components?: Type<unknown>[];
};

type Tab = {
  default?: boolean;
} & JigDocsPage;

type SinglePage = JigDocsMdSection & {
  kind: 'single';
};

type ComponentPage = {
  kind: 'component';
  component: Type<unknown>;
  /** Inputs bound onto the rendered component via `ngComponentOutletInputs`. */
  inputs?: Record<string, unknown>;
};

type Tabs = {
  kind: 'tabs';
  tabs: Tab[];
};

/**
 * A single, routable documentation page. Lives inside a {@link JigDocsGroup}.
 * Its URL is `/{tab}/{page}` — groups never appear in the path.
 */
export type JigDocsPage = {
  title: string;
  /**
   * Control sources path under `packages/controls/src`, linked from the page
   * header. Defaults to the route slug; set it only when the two differ.
   */
  source?: string;
  /** Marks the control as beta: its API may still change drastically before it is stable. */
  beta?: boolean;
  /**
   * Marks an add-on control: it needs setup beyond `@awdlab/jig`, such as theme parts and
   * optional peers, described on its Setup tab. `peer` names the third-party library it wraps.
   */
  addon?: { peer?: string };
} & (SinglePage | Tabs | ComponentPage);

/**
 * A visual section within a {@link JigDocsTab}. Renders as a labeled header in
 * the sidebar but is **not** a route segment — its pages route directly under
 * the tab.
 */
export type JigDocsGroup = {
  title: string;
  /** Marks every page of the group as beta (see {@link JigDocsPage.beta}). */
  beta?: boolean;
  pages: JigDocsPage[];
};

/**
 * A top-level documentation area (e.g. Guides, Components). Becomes the first
 * URL segment and an entry in the sidebar tab switcher. Its {@link JigDocsGroup}s
 * organize the menu below the switcher.
 */
export type JigDocsTab = {
  title: string;
  /** Overrides {@link title} in the browser tab / breadcrumb (e.g. "Component" vs "Components"). */
  tabTitle?: string;
  /** Optional icon shown next to the switcher entry. */
  icon?: string;
  groups: JigDocsGroup[];
};

export type JigDocsTabPage = JigDocsPage & {
  kind: 'tabs';
};

export type JigDocsSinglePage = JigDocsPage & {
  kind: 'single';
};
