import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import {
  type Anchor,
  inlineArrowStep,
  JigTemplate,
  type Openable,
  Platform,
} from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigAutofocus } from '@awdlab/jig/directives';
import { JigIcon } from '@awdlab/jig/icon';
import { JigPopover } from '@awdlab/jig/popover';
import { maybeCallback, JigError } from '@awdlab/jig/utils';
import {
  effectWithPrevious,
  explicitEffect,
  generateElementId,
  optionalBooleanAttribute,
} from '@awdlab/jig/utils-ng';
import { menuControlTemplate } from '@awdlab/jig-themes/templates/menu';

import { MenuTemplates } from './menu-templates';

import type { MenuItem, MenuItemDefault } from './types';
import type { Placement } from '@floating-ui/dom';
import type { IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  selector: 'jig-menu',
  imports: [
    JigPt,
    NgTemplateOutlet,
    JigTemplate,
    JigAutofocus,
    JigPopover,
    JigIcon,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './menu.html',

  providers: [provideSelf(JigMenu)],
})
export class JigMenu extends MenuTemplates implements Openable {
  protected readonly theme = this.injectThemeTemplate(menuControlTemplate, {
    submenu: () => this.isSubMenu(),
  });
  protected readonly elementId = input(generateElementId());
  /**
   * The element to which the menu is anchored. Required if {@link popover} is `true`.
   */
  public readonly anchor = input<Anchor>();
  /**
   * The menu items to display.
   */
  public readonly items = input.required<MenuItem[]>();
  /**
   * Whether to automatically set ARIA attributes on the anchor element.
   * @default true if anchor is an HTMLButtonElement, false otherwise.
   */
  public readonly autoAnchorAria = input(undefined, { transform: optionalBooleanAttribute });
  /**
   * Whether the menu is a popover. Requires {@link anchor} to be set.
   * @default false
   */
  public readonly popover = input(false, { transform: booleanAttribute });
  /**
   * The placement of the menu relative to the anchor element. Only used when {@link popover} is `true`.
   * @default bottom-start
   */
  public readonly placement = input<Placement>('bottom-start');
  /**
   * Icon type for children indicator (submenu indicator). If not set, a default icon will be used.
   */
  public readonly iconSubmenuIndicator = input<IconType>();
  /**
   * Icon type for the check mark of checked items. If not set, a default icon will be used.
   */
  public readonly iconChecked = input<IconType>();
  /**
   * Whether this menu is a submenu. Used internally.
   * @internal
   */
  public readonly isSubMenu = input(false, { transform: booleanAttribute });
  /**
   * Whether to open submenus on hover. Defaults to true in popover mode.
   * @default popover()
   */
  public readonly openSubmenuOnHover = input(undefined, { transform: optionalBooleanAttribute });

  /**
   * Emitted when the menu is fully closed.
   */
  public readonly closed = output<void>();
  /**
   * Emitted when the menu is about to close.
   */
  public readonly closing = output<void>();
  /**
   * Emitted when all menus should be closed (including parent menus). Used internally.
   * @internal
   */
  public readonly allClosed = output<void>();
  /**
   * Shows or hides the menu.
   *
   * You probably want to react to openChange events from outside to update your variable accordingly.
   */
  public readonly open = model(false);

  protected readonly maybeCallback = maybeCallback;
  protected readonly currentRouteMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  /**
   * Roving focus: exactly one item is a tab stop, the arrow keys move focus between them.
   * Defaults to the first enabled item and follows the focused one from there.
   */
  protected readonly focusedIndex = signal<number | null>(null);
  protected readonly firstEnabledIndex = computed(() =>
    this.items().findIndex(item => !('separator' in item) && !item.disabled)
  );
  protected readonly tabStopIndex = computed(() => this.focusedIndex() ?? this.firstEnabledIndex());

  private readonly _isTouchDevice = inject(Platform).isTouchDevice;
  private readonly _popover = viewChild(JigPopover);
  private readonly _menuItems = viewChildren<ElementRef<HTMLButtonElement>>('menuItem');
  private readonly _childMenus = viewChildren(JigMenu);
  protected readonly appliedOpenSubmenuOnHover = computed(
    () => this.openSubmenuOnHover() ?? this.popover()
  );
  protected readonly autofocus = signal(false);
  private _destroyed = false;
  private _escapePressed = false;
  private _focusedBeforeOpen: Element | null = null;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => (this._destroyed = true));
    effect(() => {
      if (this.popover() && !this.anchor()) {
        throw new JigError(
          'JigMenu',
          'When using popover mode, the anchor input must be provided.'
        );
      }
    });

    const autoAriaEnabled = computed(() => {
      if (this.autoAnchorAria() !== undefined) {
        return this.autoAnchorAria();
      }
      return this.anchor() instanceof HTMLButtonElement;
    });

    effectWithPrevious(this.anchor, (current, previous) => {
      if (previous instanceof HTMLElement && autoAriaEnabled()) {
        previous.removeAttribute('aria-controls');
        previous.removeAttribute('aria-expanded');
        previous.removeAttribute('aria-haspopup');
      }
      if (current instanceof HTMLElement && autoAriaEnabled()) {
        current.setAttribute('aria-controls', `${this.elementId()}_menu`);
        current.setAttribute('aria-haspopup', 'menu');
      }
    });

    effect(() => {
      const anchor = this.anchor();
      if (anchor instanceof HTMLElement && autoAriaEnabled()) {
        anchor.setAttribute('aria-expanded', this.open() ? 'true' : 'false');
      }
    });

    explicitEffect([this.open], ([open]) => {
      if (!open) {
        if (this._popover()?.open()) {
          this.hide();
        }
      }
      if (open) {
        if (!this._popover()?.open()) {
          this.show(this.autofocus());
        }
      }
    });
  }

  /**
   * Shows the menu.
   * @param focus Whether to focus the menu after showing it. Defaults to `true`.
   */
  public show(focus = true) {
    if (!this.popover()) {
      throw new JigError(
        'JigMenu',
        'The show() method can only be used when popover mode is enabled.'
      );
    }
    this._popover()?.show();
    this.autofocus.set(focus);
  }

  /**
   * Hides the menu.
   * @param emitCloseEvent Whether to emit the close event. Defaults to `true`.
   */
  public hide(emitCloseEvent = true) {
    if (!this.popover()) {
      throw new JigError(
        'JigMenu',
        'The hide() method can only be used when popover mode is enabled.'
      );
    }
    this._popover()?.hide(emitCloseEvent);
  }

  /**
   * Toggles the menu open or closed.
   */
  public toggle() {
    if (!this.popover()) {
      throw new JigError(
        'JigMenu',
        'The toggle() method can only be used when popover mode is enabled.'
      );
    }
    const popoverEl = this._popover();
    if (!popoverEl) {
      throw new JigError('JigMenu', 'Popover element is not available.');
    }
    if (popoverEl.open()) {
      this.hide();
    } else {
      this.show();
    }
  }

  protected handleKeydown(event: KeyboardEvent, subMenu?: JigMenu) {
    const enabledItems = this._menuItems()
      .map(x => x.nativeElement)
      .filter(x => !x.disabled);
    let currentIndex = enabledItems.indexOf(event.target as HTMLButtonElement);
    this._escapePressed = event.key === 'Escape';
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (event.key === 'ArrowDown') {
        currentIndex++;
      } else if (event.key === 'ArrowUp') {
        currentIndex--;
      }
      if (currentIndex < 0) {
        currentIndex = enabledItems.length - 1;
      } else if (currentIndex >= enabledItems.length) {
        currentIndex = 0;
      }
      enabledItems[currentIndex]?.focus();
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      enabledItems.at(event.key === 'Home' ? 0 : -1)?.focus();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      // Submenus nest along the inline axis: away from the parent opens, back closes.
      const step = inlineArrowStep(event.currentTarget as Element, event.key);
      if (step === 1 && subMenu) {
        this.openChildMenu(subMenu, null, 'arrow');
      } else if (step === -1 && this.isSubMenu()) {
        this._popover()?.hide();
      }
    }
  }

  protected doCloseAll() {
    this.hide();
    // Delay the closing of the parents to ensure the children close first (for animation purposes)
    requestAnimationFrame(() => {
      // An item callback may have destroyed this menu (e.g. removing the row it lives in).
      if (this._destroyed) {
        return;
      }
      this.allClosed.emit();
    });
  }

  protected checkType(item: MenuItemDefault) {
    return item.type ?? (item.checked === undefined ? null : 'checkbox');
  }

  protected itemClicked(item: MenuItem, event: Event) {
    if (this.popover()) {
      this.doCloseAll();
    }
    if ('callback' in item) {
      item.callback?.(event);
    }
  }

  protected closeChildMenus(
    closeBy: 'hover' | 'click' | 'arrow',
    menuItem: HTMLButtonElement | null
  ) {
    if (closeBy === 'hover') {
      if (this._isTouchDevice() || !this.appliedOpenSubmenuOnHover()) {
        return;
      }
      if (this.appliedOpenSubmenuOnHover()) {
        menuItem?.focus();
      }
    }
    this._childMenus().forEach(menu => {
      menu.hide(false);
    });
  }

  protected openChildMenu(
    childMenu: JigMenu,
    menuItem: HTMLButtonElement | null,
    openBy: 'hover' | 'click' | 'arrow'
  ) {
    if (openBy === 'hover') {
      if (this._isTouchDevice() || !this.appliedOpenSubmenuOnHover()) {
        return;
      }
    }
    if (childMenu.open()) {
      menuItem?.focus();
      return;
    }
    this.closeChildMenus(openBy, menuItem);
    setTimeout(() => {
      childMenu.show(openBy === 'arrow');
    });
  }

  protected popoverOpenChange(newState: boolean) {
    if (newState) {
      this._escapePressed = false;
      this._focusedBeforeOpen = this.element.nativeElement.ownerDocument.activeElement;
    }
    this.open.set(newState);
  }

  protected popoverClosing() {
    this.restoreFocus();
    this.closing.emit();
  }

  /** Browsers only restore the focus for the outermost popover, so a menu inside one does it itself. */
  private restoreFocus() {
    const host = this.element.nativeElement;
    const { activeElement, body } = host.ownerDocument;
    // On Escape the browser has already hidden the menu and dropped its focus.
    const lostToEscape = this._escapePressed && activeElement === body;
    if (
      (lostToEscape || host.contains(activeElement)) &&
      this._focusedBeforeOpen instanceof HTMLElement
    ) {
      this._focusedBeforeOpen.focus({ preventScroll: true });
    }
  }

  protected popoverClosed() {
    this.closed.emit();
  }
}
