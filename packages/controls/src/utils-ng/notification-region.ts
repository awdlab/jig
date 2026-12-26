import { signal } from '@angular/core';

import { getFocusable } from './focus-trap';

/**
 * An item managed by a {@link NotificationRegionController} — a single snackbar or
 * toast. The controller drives focus and timer state through this narrow contract.
 */
export interface NotificationRegionItem {
  /** Move DOM focus to this item's root element. */
  focus(): void;
  /** Freeze the auto-hide timer because the region as a whole holds focus. */
  regionPause(): void;
  /** Release the region-level freeze; the item resumes unless still hovered/focused. */
  regionResume(): void;
}

/**
 * Keyboard-accessibility controller for a stack of transient notifications
 * (snackbars / toasts) rendered inside a single host region.
 *
 * Implements the WAI-ARIA APG guidance for toasts: focus is never stolen when a
 * notification appears, but a global hotkey (`F6`) lets the user jump into the
 * region on demand. Within the region, a roving-tabindex model exposes exactly one
 * item to the Tab sequence while `ArrowUp`/`ArrowDown`/`Home`/`End` move between
 * items. Whenever the region holds focus, every timer in it is paused so nothing
 * disappears mid-read.
 *
 * The host component owns the wiring: it forwards its events to the handlers here
 * and binds {@link tabbableIndex} to each item's `tabindex`.
 */
export class NotificationRegionController<T extends NotificationRegionItem> {
  private readonly _host: HTMLElement;
  private readonly _items: () => readonly T[];
  private readonly _reversed: boolean;
  /** The element outside the region that had the focus last, followed by its ancestors. */
  private _outsideFocus: HTMLElement[] = [];

  /** The item index currently exposed to the Tab sequence (roving tabindex). */
  public readonly activeIndex = signal(0);

  /**
   * @param host  The region's root element, used to scope focus containment checks.
   * @param items A getter returning the live, ordered list of items (oldest first).
   * @param reversed Whether the region shows its items bottom to top, so the last item is the topmost.
   */
  constructor(host: HTMLElement, items: () => readonly T[], reversed = false) {
    this._host = host;
    this._items = items;
    this._reversed = reversed;
    this.rememberFocus(document.activeElement);
  }

  /**
   * The roving tabindex target, clamped to the current item count so the region
   * always has exactly one tabbable entry point even after items are removed.
   */
  public tabbableIndex(): number {
    const count = this._items().length;
    return count === 0 ? -1 : Math.min(this.activeIndex(), count - 1);
  }

  /** Document-level handler: `F6` moves focus to the newest notification. */
  public handleGlobalKeydown(event: KeyboardEvent): void {
    if (event.key !== 'F6') {
      return;
    }
    const items = this._items();
    if (items.length === 0) {
      return;
    }
    event.preventDefault();
    this.focusIndex(items.length - 1);
  }

  /** Region-level handler: arrow / Home / End roving between notifications. */
  public handleKeydown(event: KeyboardEvent): void {
    const items = this._items();
    if (items.length === 0) {
      return;
    }
    const last = items.length - 1;
    const current = Math.min(this.activeIndex(), last);
    const down = this._reversed ? -1 : 1;
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
        next = current + down;
        break;
      case 'ArrowUp':
        next = current - down;
        break;
      case 'Home':
        next = this._reversed ? last : 0;
        break;
      case 'End':
        next = this._reversed ? 0 : last;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.focusIndex(Math.max(0, Math.min(next, last)));
  }

  /** Region gained focus (via hotkey, Tab, or click) — pause every timer in it. */
  public handleFocusIn(): void {
    for (const item of this._items()) {
      item.regionPause();
    }
  }

  /** Region lost focus to something outside it — resume every timer. */
  public handleFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this._host.contains(next)) {
      return;
    }
    for (const item of this._items()) {
      item.regionResume();
    }
  }

  /** Document-level handler: remembers where the focus was before it came into the region. */
  public handleGlobalFocusIn(event: FocusEvent): void {
    this.rememberFocus(event.target as Element);
  }

  /**
   * Moves the focus out of a notification that is about to close: to the last focused element outside the
   * region or, when that is gone, to the first focusable element of its closest remaining ancestor.
   */
  public returnFocus(item: HTMLElement): void {
    const [last, ...ancestors] = this._outsideFocus;
    const targets = function* () {
      yield last;
      for (const ancestor of ancestors) {
        yield ancestor.isConnected ? getFocusable(ancestor)[0] : undefined;
      }
    };
    for (const target of targets()) {
      if (!item.contains(document.activeElement)) {
        return;
      }
      target?.focus();
    }
  }

  private rememberFocus(element: Element | null): void {
    if (!element || element === document.body || this._host.contains(element)) {
      return;
    }
    this._outsideFocus = [];
    for (let el: Element | null = element; el && el !== document.body; el = el.parentElement) {
      this._outsideFocus.push(el as HTMLElement);
    }
  }

  private focusIndex(index: number): void {
    this.activeIndex.set(index);
    this._items()[index]?.focus();
  }
}
