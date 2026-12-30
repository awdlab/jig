import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  type Signal,
  signal,
  TemplateRef,
  Type,
  untracked,
  viewChild,
} from '@angular/core';
import {
  type CloseBy,
  toModalCloseBy,
  toPopoverCloseBy,
  JIG_CONFIG,
  JigTemplate,
  type Openable,
  Platform,
} from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigActionButton, JigButton } from '@awdlab/jig/button';
import { JigDefer } from '@awdlab/jig/defer';
import { JigMovable, JigResizable } from '@awdlab/jig/directives';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { JigKeyboardShortcut } from '@awdlab/jig/kbd';
import { generateElementId, OverlayLifecycle } from '@awdlab/jig/utils-ng';
import { dialogControlTemplate } from '@awdlab/jig-themes/templates/dialog';

import { DialogTemplates } from './dialog-templates';
import { PromptDialogBase } from './prompt-dialog-base';

import type { DialogBeforeClose, DialogRole, DialogSize } from './types';
import type { JigActionButtonConfig } from '@awdlab/jig/api';

/** Maps `''`/`'true'` to `true` and `'false'` to `false`, keeping `'auto'`. */
function fullscreenAttribute(value: unknown): boolean | 'auto' {
  return value === 'auto' ? 'auto' : booleanAttribute(value);
}

type TypedContent = {
  template?: TemplateRef<unknown>;
  string?: string;
  component?: Type<unknown>;
};

/**
 * @category control
 */
@Component({
  selector: 'jig-dialog',
  imports: [
    NgTemplateOutlet,
    JigTemplate,
    JigMovable,
    JigDefer,
    JigPt,
    JigButton,
    JigActionButton,
    NgComponentOutlet,
    JigIcon,
    JigResizable,
    JigKeyboardShortcut,
  ],
  templateUrl: './dialog.html',

  providers: [provideSelf(JigDialog)],
  // The role belongs to the inner `<dialog>`, so a static `role` must not stay on the host.
  host: { '[attr.role]': 'null' },
})
export class JigDialog<
  T,
  Buttons extends JigActionButtonConfig<T extends PromptDialogBase<any, infer B> ? B : unknown>[],
>
  extends DialogTemplates<T>
  implements Openable
{
  protected readonly theme = this.injectThemeTemplate(dialogControlTemplate, 'root');
  protected readonly i18n = inject(I18n).translations;
  protected readonly headerId = generateElementId();

  private readonly _dialogElement = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly _movable = viewChild('dialog', { read: JigMovable });
  private readonly _resizable = viewChild('dialog', { read: JigResizable });
  private readonly _platform = inject(Platform);
  protected readonly headerElement = viewChild<ElementRef<HTMLElement>>('header');
  /**
   * Shows or hides the dialog.
   *
   * You probably want to react to openChange events from outside to update your variable accordingly.
   * @default true
   */
  public readonly open = model(true);
  /**
   * When `true`, the content will be loaded lazily when the dialog is opened for the first time.
   * Only applies when using a template for the content.
   * @default false
   */
  public readonly lazy = input(false, { transform: booleanAttribute });
  /**
   * When {@link lazy} is `true`, setting this to `true` will cache the content after the first load.
   * @default false
   */
  public readonly cache = input(false, { transform: booleanAttribute });
  /**
   * When `true`, the dialog will be shown as a modal dialog making the background content non-interactable.
   * @default false
   */
  public readonly modal = input(false, { transform: booleanAttribute });
  /**
   * When `true`, the `<dialog>` itself receives the initial focus instead of an element inside it,
   * even one with its own `autofocus`. Chromium ignores this for a {@link modal} dialog.
   * @default false
   */
  public readonly autofocus = input(false, { transform: booleanAttribute });
  /**
   * The title of the dialog. Displayed in the default header template.
   */
  public readonly title = input<string | null | undefined>(null);
  /**
   * Whether the close (X) button is rendered in the header.
   * Set to `false` for chromeless dialogs — with no title and no header template
   * the header is then dropped entirely.
   * A {@link fullscreen} dialog without it needs its own way to close.
   * @default true
   */
  public readonly closeButton = input(true, { transform: booleanAttribute });
  /**
   * Accessible name for the dialog. Use it when the dialog has no visible title,
   * for example a chromeless dialog. Ignored when {@link title} is set.
   */
  public readonly label = input<string>();
  /**
   * The id of the element that describes the dialog, such as the text of a question. Set as `aria-describedby`.
   */
  public readonly describedBy = input<string>();
  /**
   * The role of the dialog. Use `alertdialog` for a message or question that needs an answer, together with {@link describedBy}.
   * @default dialog
   */
  public readonly role = input<DialogRole>('dialog');
  /**
   * Determines how the dialog can be closed by the user.
   * - `'any'` - The dialog can be closed by clicking outside the dialog or pressing the Escape key.
   * - `'escape'` - The dialog can only be closed by pressing the Escape key.
   * - `'none'` - The dialog cannot be closed by user interaction. It can only be closed programmatically.
   * @default any
   */
  public readonly closeBy = input<CloseBy>('any');
  /**
   * Asked before the user closes the dialog with Escape, the close button or a click outside; `false` keeps it open.
   * With a promise the dialog stays open until it resolves, and further attempts are ignored meanwhile.
   * Setting {@link open} or calling `hide()` does not ask. Set it before a non-{@link modal} dialog opens.
   */
  public readonly beforeClose = input<DialogBeforeClose>();
  /**
   * The size of the dialog. You can set any CSS size value (e.g. `300px`, `50%`, `auto`, `min-content`, etc.) for each property.
   */
  public readonly size = input<DialogSize>({});
  /**
   * Fills the viewport — `'auto'` only on compact viewports (narrower or shorter than 600px), where it also opens as a modal.
   * While fullscreen, {@link size}, {@link movable} and {@link resizable} are ignored; with {@link closeButton} `false` you must supply a way to close it, as phones have no Escape key and there is no backdrop to tap.
   * Change the default for all dialogs with the `defaults.dialog.fullscreen` config.
   * @default auto
   */
  public readonly fullscreen = input<boolean | 'auto', unknown>(
    inject(JIG_CONFIG).defaults.dialog.fullscreen,
    { transform: fullscreenAttribute }
  );
  /**
   * Action buttons to be displayed in the footer of the dialog.
   */
  public readonly footerButtons = input<Buttons>();
  /**
   * Whether the dialog is movable by dragging its header.
   * @default false
   */
  public readonly movable = input(false, { transform: booleanAttribute });
  /**
   * Whether the dialog is resizable.
   * @default false
   */
  public readonly resizable = input(false, { transform: booleanAttribute });
  /**
   * The result of the dialog, which is the `value` of the button that was clicked to close the dialog or null.
   */
  public readonly buttonClicked = output<Buttons[number]['value'] | null>();
  /**
   * Emits when the dialog has fully closed.
   */
  public readonly closed = output();
  /**
   * Emits when the dialog starts closing, before its exit animation.
   * Use {@link closed} to react once the animation has finished.
   */
  public readonly closing = output();

  /**
   * Emits when a prompt dialog resolves. Carries the value produced by the prompt content
   * and the {@link footerButtons} value that triggered it, or `null` for both when cancelled.
   */
  public readonly promptResult = output<{
    value: (T extends PromptDialogBase<infer D, Buttons[number]['value']> ? D : never) | null;
    button: Buttons[number]['value'] | null;
  }>();

  private readonly _latestClickedButtonValue = signal<{ button: Buttons[number]['value'] } | null>(
    null
  );

  private readonly _isPrompt = computed(
    () => this.typedContent().component?.prototype instanceof PromptDialogBase
  );
  private _promptResolved = false;

  protected readonly contentComponentInputs = computed(() => {
    const latestButton = this._latestClickedButtonValue();
    if (!this._isPrompt() || latestButton === null) {
      return {};
    }
    return {
      jigPromptDialogResolveFn: {
        button: latestButton.button,
        fn: (result: T extends PromptDialogBase<infer D, Buttons[number]['value']> ? D : never) => {
          this._promptResolved = true;
          this.promptResult.emit({
            value: result,
            button: latestButton.button,
          });
          this._latestClickedButtonValue.set(null);
          this.open.set(false);
        },
      },
    };
  });

  protected readonly isFullscreen = computed(() => {
    const fullscreen = this.fullscreen();
    return fullscreen === 'auto' ? this._platform.isCompactViewport() : fullscreen;
  });
  protected readonly appliedSize = computed<DialogSize>(() =>
    this.isFullscreen() ? {} : this.size()
  );
  private readonly _openedModal = signal(false);
  private _pressedOnBackdrop = false;
  private _pressedOutside = false;
  /** Set while {@link beforeClose} is being asked. */
  private _closeRequest: object | null = null;
  private readonly _document = inject(DOCUMENT);
  /** Whether an open popover was shown without the native light dismiss, because {@link beforeClose} needs a say. */
  private readonly _ownLightDismiss = signal(false);
  /** Whether the dialog is modal — latched at open, so a viewport change cannot switch modes mid-way. */
  protected readonly effectiveModal: Signal<boolean> = computed(() =>
    this._lifecycle.isFullyClosed() ? this.modal() || this.isFullscreen() : this._openedModal()
  );

  /**
   * How a modal dialog can be closed by the user.
   */
  protected readonly modalClosedBy = computed(() => {
    const closeBy = this.closeBy();
    // With a guard, `onBackdropPointer` alone handles the backdrop, so one click asks once.
    return toModalCloseBy(closeBy === 'any' && this.beforeClose() ? 'escape' : closeBy);
  });

  /**
   * Open/close state, the native dialog/popover calls and the `popover` attribute — the
   * attribute exists only while open in popover mode, and never in modal mode.
   */
  private readonly _lifecycle: OverlayLifecycle = new OverlayLifecycle(
    () => this._dialogElement().nativeElement,
    {
      mode: () => (this.effectiveModal() ? 'modal' : 'popover'),
      control: this,
      popoverValue: () => (this._ownLightDismiss() ? 'manual' : toPopoverCloseBy(this.closeBy())),
      onOpening: () => {
        this._promptResolved = false;
        this._openedModal.set(this.modal() || this.isFullscreen());
        this._ownLightDismiss.set(!!this.beforeClose() && this.closeBy() === 'any');
      },
      onClosing: () => {
        this._closeRequest = null;
        this.cancelPrompt();
      },
    }
  );
  protected readonly showHeader = computed(
    () => this.hasHeaderTemplate() || !!this.title() || this.closeButton()
  );
  protected readonly showFooter = computed(
    () => this.hasFooterTemplate() || !!this.footerButtons()?.length
  );
  /**
   * Only reference the header id when something actually renders it, so the dialog
   * never points `aria-labelledby` at a missing element.
   */
  protected readonly labelledBy = computed(() =>
    this.title() || this.hasHeaderTemplate() ? this.headerId : null
  );
  protected readonly ariaLabel = computed(() =>
    this.labelledBy() ? null : (this.label() ?? null)
  );
  /** `true` once the dialog is closed and done animating — the cue to unmount content. */
  protected readonly isFullyClosed = this._lifecycle.isFullyClosed;

  protected readonly typedContent = computed<TypedContent>(() => {
    const content = this.contentTemplate();
    if (!content) {
      return {};
    }
    if (typeof content === 'string') {
      return { string: content };
    } else if (content instanceof TemplateRef) {
      return { template: content };
    } else {
      return { component: content };
    }
  });

  /**
   * Backdrop taps of a modal dialog. Safari has no `closedby` support, so the light dismiss has to
   * be done here, and the gesture must never reach the page behind: the browser hit-tests the
   * synthesized click after the dialog has already left the top layer.
   */
  protected onBackdropPointer(event: MouseEvent | TouchEvent): void {
    if (!this.effectiveModal() || !this.isOnBackdrop(event)) {
      return;
    }
    event.preventDefault();
    // A press that started inside (a drag, a text selection) is not a backdrop tap.
    if (this._pressedOnBackdrop && this.closeBy() === 'any') {
      void this.requestClose(() => this.hideDeferred());
    }
  }

  protected onBackdropPress(event: PointerEvent): void {
    this._pressedOnBackdrop = this.isOnBackdrop(event);
  }

  /** Keeps the focus where it is when {@link beforeClose} may refuse the close. */
  protected onBackdropMouseDown(event: MouseEvent): void {
    if (this.beforeClose() && this.effectiveModal() && this.isOnBackdrop(event)) {
      event.preventDefault();
    }
  }

  /** Whether the event hit the backdrop: the `<dialog>` itself, outside its box. */
  private isOnBackdrop(event: MouseEvent | TouchEvent): boolean {
    const element = this._dialogElement().nativeElement;
    if (event.target !== element) {
      return false;
    }
    const point = 'changedTouches' in event ? event.changedTouches[0] : event;
    const rect = element.getBoundingClientRect();
    return (
      !!point &&
      (point.clientX < rect.left ||
        point.clientX > rect.right ||
        point.clientY < rect.top ||
        point.clientY > rect.bottom)
    );
  }

  /** The native close request of a modal dialog. */
  protected onCancel(event: Event): void {
    // The browser does not let every request be refused; the dialog is closing then.
    if (this.beforeClose() && event.cancelable) {
      event.preventDefault();
      void this.requestClose(() => this.hideDeferred());
      return;
    }
    this.hideDeferred();
  }

  protected onToggle(event: ToggleEvent): void {
    if (event.newState === 'closed') {
      this.hideDeferred();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Modal dialogs handle Escape via the native (cancel) event
    if (this.effectiveModal()) {
      return;
    }
    if (event.key !== 'Escape' || (event.target as HTMLElement).tagName !== 'DIALOG') {
      // TODO: limitation: when focus is inside a different element, we cannot know if it is safe to close, so we skip it
      return;
    }
    if (this.closeBy() === 'escape') {
      void this.requestClose(() => this._lifecycle.hide());
    }
  }

  /** Runs `close` unless {@link beforeClose} refuses. */
  private async requestClose(close: () => void): Promise<void> {
    const beforeClose = this.beforeClose();
    if (!beforeClose) {
      close();
      return;
    }
    if (this._closeRequest || !this.open()) {
      return;
    }
    const request = (this._closeRequest = {});
    try {
      const allowed = await beforeClose();
      // Closed by the app or destroyed meanwhile: the answer is stale.
      if (allowed && this._closeRequest === request) {
        close();
      }
    } finally {
      if (this._closeRequest === request) {
        this._closeRequest = null;
      }
    }
  }

  private hideDeferred(): void {
    /**
     * In case the dialog is closed with the same click event that tries to open it again immediately,
     * we need to wait for the next animation frame to avoid a stuck state where the outside thinks it's opened
     * but inside `open` is set to false.
     */
    const wasOpen = this.open();
    requestAnimationFrame(() => {
      // Reopened while the close was deferred — discard the stale close.
      if (!wasOpen && this.open()) {
        return;
      }
      this._lifecycle.hide();
    });
  }

  /**
   * Escape has to be stopped at `keydown`: browsers let the `cancel` event of a second Escape in a row not be prevented.
   */
  private onGuardedEscape(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
      return;
    }
    if (!this.isTopmost(event.target)) {
      return;
    }
    event.preventDefault();
    void this.requestClose(() => this._lifecycle.hide());
  }

  /** Whether Escape is meant for this dialog and not for a popover or another dialog above it. */
  private isTopmost(target: EventTarget | null): boolean {
    const element = this._dialogElement().nativeElement;
    const isInsideAll = (selector: string) =>
      Array.from(this._document.querySelectorAll(selector)).every(layer => layer.contains(element));
    if (!isInsideAll(':popover-open:not([popover="manual"])')) {
      return false;
    }
    const focused = target instanceof Element ? target.closest('dialog') : null;
    if (focused === element) {
      return true;
    }
    return (!focused || focused.contains(element)) && isInsideAll('dialog:modal');
  }

  /** Whether the event hit the page behind this dialog, and not a layer above it. */
  private isOutside(event: Event): boolean {
    const element = this._dialogElement().nativeElement;
    if (!(event.target instanceof Element) || event.composedPath().includes(element)) {
      return false;
    }
    const layer = event.target.closest('dialog:modal, :popover-open');
    return !layer || layer.contains(element);
  }

  constructor() {
    super();
    effect(() => {
      if (this.isFullscreen()) {
        untracked(() => {
          this._movable()?.reset();
          this._resizable()?.reset();
        });
      }
    });
    effect(onCleanup => {
      const modal = this.effectiveModal();
      const guarded = modal
        ? !!this.beforeClose() && this.closeBy() !== 'none'
        : this._ownLightDismiss();
      if (!guarded || !this._lifecycle.isOpen()) {
        return;
      }
      const listeners = new AbortController();
      const { signal } = listeners;
      onCleanup(() => listeners.abort());
      this._document.addEventListener('keydown', event => this.onGuardedEscape(event), { signal });
      if (modal) {
        return;
      }
      this._pressedOutside = false;
      this._document.addEventListener(
        'pointerdown',
        event => (this._pressedOutside = this.isOutside(event)),
        { signal, capture: true }
      );
      this._document.addEventListener(
        'click',
        event => {
          if (this._pressedOutside && this.isOutside(event)) {
            void this.requestClose(() => this.hideDeferred());
          }
        },
        { signal }
      );
    });
    inject(DestroyRef).onDestroy(() => (this._closeRequest = null));
  }

  private cancelPrompt() {
    this._latestClickedButtonValue.set(null);
    if (this._isPrompt() && !this._promptResolved) {
      this.promptResult.emit({ value: null, button: null });
    }
  }

  protected closeWithButton() {
    void this.requestClose(() => this.open.set(false));
  }

  /**
   * Opens the dialog. Alternatively, you can also set the `open` input to `true`.
   */
  public show(): void {
    this.open.set(true);
  }
  public hide(): void {
    this.open.set(false);
  }
  public toggle(): void {
    this.open.update(open => !open);
  }

  protected singleButtonTypeFix(button: unknown): Buttons[number] {
    return button as Buttons[number];
  }

  protected buttonClick(button: Buttons[number]['value']): void {
    this.buttonClicked.emit(button);
    this._latestClickedButtonValue.set({ button });
  }
}
