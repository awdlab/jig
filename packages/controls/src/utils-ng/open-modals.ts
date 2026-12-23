import { afterRenderEffect, signal } from '@angular/core';

/** The modal dialogs in the top layer, oldest first. */
const openModals = signal<readonly HTMLElement[]>([]);

/** Registers a dialog that was just opened with `showModal()`. */
export function addOpenModal(dialog: HTMLElement): void {
  openModals.update(modals => [...modals, dialog]);
}

/** Removes a dialog that closes or is destroyed. No-op for one that is not registered. */
export function removeOpenModal(dialog: HTMLElement): void {
  if (openModals().includes(dialog)) {
    openModals.update(modals => modals.filter(modal => modal !== dialog));
  }
}

/**
 * Keeps a `popover="manual"` region inside the topmost modal dialog, because a modal makes
 * everything outside itself inert. The region returns to its original parent when none is open.
 *
 * @param region The region's root element.
 * @param hasItems Whether the region has something to show; an empty one does not enter a dialog.
 */
export function keepInTopmostModal(region: HTMLElement, hasItems: () => boolean): void {
  let home: HTMLElement | null = null;
  afterRenderEffect(() => {
    const modal = openModals().at(-1);
    if (modal && !hasItems()) {
      return;
    }
    home ??= region.parentElement;
    const parent = modal ?? home;
    if (!parent || region.parentElement === parent) {
      return;
    }
    parent.append(region);
    // Leaving the document closes a popover, and reopening it puts it above the dialog.
    if (region.hasAttribute('popover')) {
      region.togglePopover(true);
    }
  });
}
