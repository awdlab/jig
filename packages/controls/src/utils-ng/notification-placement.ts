import { afterRenderEffect, DestroyRef, inject } from '@angular/core';

/** The modal dialog in front of all others. */
function topmostModal(): HTMLElement | undefined {
  const modals = [...document.querySelectorAll<HTMLElement>('dialog[open]')].filter(dialog =>
    dialog.matches(':modal')
  );
  if (modals.length < 2) {
    return modals[0];
  }
  // Everything outside the topmost modal is inert, so a hit test only finds that one or its backdrop.
  const hit = document.elementFromPoint(0, 0)?.closest<HTMLElement>('dialog:modal');
  return hit ?? modals.at(-1);
}

/**
 * Puts a notification region into the topmost modal dialog whenever a notification is added,
 * because a modal makes everything outside itself inert. When that dialog closes or leaves the
 * document, the region moves on to the next open modal or back to its original parent.
 *
 * @param region The region's root element, a `popover="manual"` while it has items.
 * @param items The notifications shown, oldest first, with ascending ids.
 */
export function placeInTopmostModal(
  region: HTMLElement,
  items: () => readonly { id: number }[]
): void {
  let home: HTMLElement | null = null;
  let modal: HTMLElement | undefined;
  let newestId = -1;
  let observer: MutationObserver | undefined;

  const place = () => {
    home ??= region.parentElement;
    modal = topmostModal();
    const parent = modal ?? home;
    if (parent && region.parentElement !== parent) {
      const focused = document.activeElement;
      const hadFocus = region.contains(focused);
      parent.append(region);
      // Leaving the document closes a popover; the attribute tells that it is still in use.
      if (region.hasAttribute('popover')) {
        region.togglePopover(true);
      }
      if (hadFocus) {
        (focused as HTMLElement).focus();
      }
    }
    observer?.disconnect();
    if (modal) {
      // A dialog removed from the document fires no `close` event, so watch the DOM instead.
      observer ??= new MutationObserver(() => {
        if (!modal?.isConnected || !modal.matches(':modal')) {
          place();
        }
      });
      observer.observe(document, { subtree: true, childList: true, attributeFilter: ['open'] });
    }
  };

  afterRenderEffect(() => {
    const id = items().at(-1)?.id ?? -1;
    if (id > newestId) {
      newestId = id;
      place();
    }
  });
  inject(DestroyRef).onDestroy(() => observer?.disconnect());
}
