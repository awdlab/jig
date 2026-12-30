import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import {
  JIG_CONFIG,
  JigTemplate,
  type Openable,
  Platform,
  type PopoverCloseBy,
  toPopoverCloseBy,
} from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { JigDefer } from '@awdlab/jig/defer';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import {
  autoBooleanAttribute,
  FocusTrap,
  generateElementId,
  OverlayLifecycle,
} from '@awdlab/jig/utils-ng';
import { drawerControlTemplate } from '@awdlab/jig-themes/templates/drawer';

import { DrawerTemplates } from './drawer-templates';

import type { IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  selector: 'jig-drawer',
  templateUrl: './drawer.html',
  imports: [JigPt, NgTemplateOutlet, JigDefer, JigButton, JigIcon, JigTemplate],
  providers: [provideSelf(JigDrawer)],
  host: {
    '(toggle)': 'onToggle($event)',
    '[attr.aria-modal]': 'modal() ? "true" : null',
    // A modal overlay is a dialog; a non-modal side panel is complementary
    // landmark content. `aria-modal` is only coherent on the dialog role.
    '[attr.role]': 'modal() ? "dialog" : "complementary"',
    '[attr.aria-labelledby]': 'header() ? headerId : null',
    '[attr.data-position]': 'position()',
    '[attr.data-auto-height]': 'autoHeight() ? "" : null',
  },
})
export class JigDrawer extends DrawerTemplates implements Openable {
  protected readonly theme = this.injectThemeTemplate(drawerControlTemplate, {
    root: true,
    horizontal: () => this.horizontal(),
  });
  protected readonly i18n = inject(I18n).translations;
  protected readonly headerId = generateElementId();
  private _focusTrap?: FocusTrap;

  /**
   * Emits when the drawer has fully closed.
   */
  public readonly closed = output();
  /**
   * Emits when the drawer starts closing, before its exit animation.
   * Use {@link closed} to react once the animation has finished.
   */
  public readonly closing = output();
  /**
   * Shows or hides the drawer.
   *
   * You probably want to react to openChange events from outside to update your variable accordingly.
   * @default false
   */
  public readonly open = model<boolean>(false);
  /**
   * How the drawer closes depending on user interaction.
   * @default any
   */
  public readonly closeBy = input<PopoverCloseBy>('any');
  /**
   * Whether the drawer is a modal or not.
   * A modal drawer prevents interaction with the rest of the page while open.
   * @default false
   */
  public readonly modal = input(false, { transform: booleanAttribute });
  /**
   * Edge the drawer is docked to. `'start'`/`'end'` follow the writing direction,
   * so a `'start'` drawer opens from the left in LTR and from the right in RTL.
   * @default start
   */
  public readonly position = input<'top' | 'end' | 'bottom' | 'start' | 'fullscreen'>('start');
  /**
   * The width or height of the drawer depending on its position. With `auto`, a drawer at the
   * top or bottom is as high as its content, up to a maximum of 90% of the viewport.
   * @default 300px
   */
  public readonly size = input<string>('300px');
  /**
   * Fills the viewport and ignores {@link size} — `'auto'` only on compact viewports (narrower or shorter than 600px).
   * Change the default for all drawers with the `defaults.drawer.fullscreen` config.
   * The {@link position} `'fullscreen'` always fills it.
   * @default auto
   */
  public readonly fullscreen = input<boolean | 'auto', unknown>(
    inject(JIG_CONFIG).defaults.drawer.fullscreen,
    { transform: autoBooleanAttribute }
  );
  /**
   * Header text of the drawer
   */
  public readonly header = input<string>();
  /**
   * The icon to use for the close button in the default header template
   */
  public readonly iconClose = input<IconType>();
  /**
   * Lazy load the drawer content
   * @default false
   */
  public readonly lazy = input(false, { transform: booleanAttribute });
  /**
   * Whether to cache the lazy loaded content
   * @default false
   */
  public readonly cache = input(false, { transform: booleanAttribute });

  protected readonly appliedPosition = computed(() => {
    const fullscreen = this.fullscreen();
    const fills = fullscreen === 'auto' ? this.platform.isCompactViewport() : fullscreen;
    return fills ? 'fullscreen' : this.position();
  });
  protected readonly autoHeight = computed(() => {
    const position = this.appliedPosition();
    return this.size() === 'auto' && (position === 'top' || position === 'bottom');
  });

  private readonly platform = inject(Platform);
  /**
   * Open/close state, the native popover calls and the `popover` attribute. The
   * attribute only exists while open, so a closed drawer is not a top-layer element.
   */
  private readonly _lifecycle = new OverlayLifecycle(() => this.element.nativeElement, {
    mode: () => 'popover',
    control: this,
    popoverValue: () => toPopoverCloseBy(this.closeBy()),
  });

  /** `true` once the drawer is closed and done animating — the cue to unmount content. */
  protected readonly isFullyClosed = this._lifecycle.isFullyClosed;
  protected readonly horizontal = computed(
    () => this.position() === 'top' || this.position() === 'bottom'
  );
  protected readonly doClose = this.hide.bind(this);

  constructor() {
    super();
    // Traps focus in an open modal drawer after render, so the deferred content exists before it is focused.
    afterRenderEffect(() => {
      if (this.open() && this.modal()) {
        (this._focusTrap ??= new FocusTrap(this.element.nativeElement)).activate();
      } else {
        this._focusTrap?.deactivate();
      }
    });

    effect(() => {
      const position = this.appliedPosition();

      if (position === 'fullscreen') {
        this.element.nativeElement.style.top = '0';
        this.element.nativeElement.style.bottom = '0';
        this.element.nativeElement.style.insetInlineStart = '0';
        this.element.nativeElement.style.insetInlineEnd = '0';
        this.element.nativeElement.style.width = '100%';
        this.element.nativeElement.style.height = '100%';
        return;
      }

      this.element.nativeElement.style.top = position !== 'bottom' ? '0' : 'unset';
      this.element.nativeElement.style.bottom = position !== 'top' ? '0' : 'unset';
      this.element.nativeElement.style.insetInlineStart = position !== 'end' ? '0' : 'unset';
      this.element.nativeElement.style.insetInlineEnd = position !== 'start' ? '0' : 'unset';
      if (position === 'start' || position === 'end') {
        this.element.nativeElement.style.width = this.size();
        this.element.nativeElement.style.height = '100%';
      } else {
        this.element.nativeElement.style.height = this.size();
        this.element.nativeElement.style.width = '100%';
      }
    });
  }

  /**
   * Opens the drawer. Alternatively, you can also set the `open` input to `true`.
   */
  public show() {
    untracked(() => this._lifecycle.show());
  }

  /**
   * Closes the drawer. Alternatively, you can also set the `open` input to `false`.
   */
  public hide() {
    untracked(() => this._lifecycle.hide());
  }

  /**
   * Toggles the drawer open or closed. Alternatively, you can also set the `open` input accordingly.
   */
  public toggle() {
    if (untracked(this.open)) {
      this.hide();
    } else {
      this.show();
    }
  }

  protected onToggle(event: Event) {
    this._lifecycle.onNativeToggle(event);
  }
}
