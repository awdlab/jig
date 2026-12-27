import { toggleClass } from '@awdlab/jig/utils';

import type { JigTableTh } from './table-th';

/** Where a sticky column sits: its edge, its position there, and whether it borders the scrolling columns. */
export type StickyInfo = { side: 'start' | 'end'; index: number; isEdge: boolean };

/** Pins a header or body cell to its inline edge, or releases it when `info` is `null`. */
export function applyStickyCell(
  el: HTMLElement,
  theme: JigTableTh['theme'],
  info: StickyInfo | null
): void {
  for (const side of ['start', 'end'] as const) {
    const isSticky = info?.side === side;
    toggleClass(el, theme.class(`sticky-${side}`), isSticky);
    toggleClass(el, theme.class(`sticky-${side}-edge`), isSticky && info.isEdge);
    // The offsets accumulate in visual column order, so logical insets keep them right under RTL.
    el.style.setProperty(
      `inset-inline-${side}`,
      isSticky ? `var(--jig-sticky-${side}-offset-${info.index})` : null
    );
  }
  el.style.position = info ? 'sticky' : '';
}
