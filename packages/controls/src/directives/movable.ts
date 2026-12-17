import {
  booleanAttribute,
  computed,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { domEventHandler, domEventSignal } from '@awdlab/jig/api/ng';
import { JigBase, provideSelf } from '@awdlab/jig/base';
import { clamp } from '@awdlab/jig/utils';
import { signalWithPrevious } from '@awdlab/jig/utils-ng';
import { movableDirectiveTemplate } from '@awdlab/jig-themes/templates/api';

/**
 * Makes its host element draggable with the pointer by writing `left`/`top`
 * inline styles (and switching the host to `position: fixed` when it is not
 * already positioned).
 *
 * Combine with {@link JigResizable} — the resize logic calls
 * {@link JigMovable.bakePosition} so a resized element keeps its place.
 *
 * @category directive
 */
@Directive({
  selector: '[jigMovable]',
  providers: [provideSelf(JigMovable)],
})
export class JigMovable extends JigBase<'movable'> {
  protected readonly theme = this.injectThemeTemplate(movableDirectiveTemplate, {
    movable: () => this.enabled(),
    moved: () => this.dragged(),
  });
  private readonly _el = inject<ElementRef<HTMLElement>>(ElementRef<HTMLElement>);
  private readonly _document = inject(DOCUMENT);

  /**
   * Whether the element is movable.
   * @default true
   * @alias jigMovable
   */
  public readonly enabled = input(true, { transform: booleanAttribute, alias: 'jigMovable' });

  /**
   * The handle element used to drag the element. If omitted, the entire element will be used as the drag handle.
   * @default null
   * @alias jigMovableDragHandle
   */
  public readonly dragHandle = input<HTMLElement | null>(null, { alias: 'jigMovableDragHandle' });

  /**
   * When `true`, the cursor will change to indicate that the element / drag handle is movable.
   * @default true
   * @alias jigMovableChangeCursor
   */
  public readonly changeCursor = input(true, {
    transform: booleanAttribute,
    alias: 'jigMovableChangeCursor',
  });

  /**
   * When `true`, the movement will be limited to the viewport.
   * @default true
   * @alias jigMovableLimitToViewport
   */
  public readonly limitToViewport = input(true, {
    transform: booleanAttribute,
    alias: 'jigMovableLimitToViewport',
  });

  private readonly _jigMovableDragHandleWithPrevious = signalWithPrevious(this.dragHandle, null);

  private readonly _eventElement = computed(() => {
    const handle = this.dragHandle();
    return handle ?? this._el.nativeElement;
  });

  protected readonly dragged = signal(false);

  private readonly _pointerDownSignal = domEventSignal(this._eventElement, 'pointerdown');
  private readonly _pointerMoveSignal = domEventSignal(this._document, 'pointermove');
  private readonly _pointerUpSignal = domEventSignal(this._document, 'pointerup');
  private readonly _pointerCancelSignal = domEventSignal(this._document, 'pointercancel');

  private readonly _isDragging = signal(false);
  private _startX = 0;
  private _startY = 0;
  private _blockedDown: PointerEvent | null = null;
  private _handledDown: PointerEvent | null = null;

  constructor() {
    super();

    domEventHandler(this._el.nativeElement, 'touchmove', e => {
      if (!this.enabled()) {
        return;
      }
      if (e.cancelable) {
        e.preventDefault();
      }
    });

    effect(() => {
      if (!this.enabled()) {
        return;
      }
      const pointerDown = this._pointerDownSignal();
      // Re-enabling re-runs this effect with the last press, which must not start a drag again.
      if (pointerDown === this._handledDown) {
        return;
      }
      this._handledDown = pointerDown;
      // check if primary button or touch
      if (pointerDown && (pointerDown.button === 0 || pointerDown.pointerType === 'touch')) {
        if (pointerDown === this._blockedDown) {
          return;
        }
        this._isDragging.set(true);
        this._startX = pointerDown.clientX - this._el.nativeElement.offsetLeft;
        this._startY = pointerDown.clientY - this._el.nativeElement.offsetTop;
      }
    });

    effect(() => {
      if (!this.enabled()) {
        return;
      }
      const pointerMove = this._pointerMoveSignal();
      if (pointerMove && untracked(this._isDragging)) {
        this.dragged.set(true);
        const newLeft = pointerMove.clientX - this._startX;
        const newTop = pointerMove.clientY - this._startY;

        if (this.limitToViewport()) {
          // The root's client box is the viewport, whatever the height of the page content.
          const viewport = this._document.documentElement;
          const elRect = this._el.nativeElement.getBoundingClientRect();

          const clampedLeft = clamp(newLeft, 0, viewport.clientWidth - elRect.width);
          const clampedTop = clamp(newTop, 0, viewport.clientHeight - elRect.height);

          this._el.nativeElement.style.left = `${clampedLeft}px`;
          this._el.nativeElement.style.top = `${clampedTop}px`;
        } else {
          this._el.nativeElement.style.left = `${pointerMove.clientX - this._startX}px`;
          this._el.nativeElement.style.top = `${pointerMove.clientY - this._startY}px`;
        }

        this._el.nativeElement.style.width = `${this._el.nativeElement.offsetWidth}px`;
        this._el.nativeElement.style.height = `${this._el.nativeElement.offsetHeight}px`;
        if (
          !['fixed', 'absolute', 'static'].includes(
            getComputedStyle(this._el.nativeElement).position
          )
        ) {
          this._el.nativeElement.style.position = 'fixed';
        }
      }
    });

    effect(() => {
      if (!this.enabled()) {
        return;
      }
      // touch scrolling takes the pointer over and fires pointercancel instead of pointerup
      const pointerEnd = this._pointerUpSignal() ?? this._pointerCancelSignal();
      if (pointerEnd && untracked(this._isDragging)) {
        this._isDragging.set(false);
      }
    });

    effect(() => {
      if (!this.enabled()) {
        this._isDragging.set(false);
      }
    });

    effect(() => {
      this.refreshCursor();
    });
  }

  /**
   * Hands a gesture to another directive on the same host, so it does not double as a
   * move. {@link JigResizable} passes the `pointerdown` its grip owns, `null` otherwise.
   */
  public blockGesture(pointerDown: PointerEvent | null): void {
    this._blockedDown = pointerDown;
  }

  public bakePosition() {
    this._el.nativeElement.style.left = `${this._el.nativeElement.offsetLeft}px`;
    this._el.nativeElement.style.top = `${this._el.nativeElement.offsetTop}px`;
    if (
      !['fixed', 'absolute', 'static'].includes(getComputedStyle(this._el.nativeElement).position)
    ) {
      this._el.nativeElement.style.position = 'fixed';
    }
    this.dragged.set(true);
  }

  /** Drops the dragged position, so the host falls back to its stylesheet placement. */
  public reset(): void {
    for (const property of ['left', 'top', 'width', 'height', 'position']) {
      this._el.nativeElement.style.removeProperty(property);
    }
    this._isDragging.set(false);
    this.dragged.set(false);
  }

  private refreshCursor() {
    const handle = this._jigMovableDragHandleWithPrevious();
    if (handle.previous && handle.previous !== handle.current) {
      handle.previous.classList.remove(
        this.theme.class('drag-handle-grab'),
        this.theme.class('drag-handle-grabbing')
      );
    }
    if (!this.enabled() || !this.changeCursor()) {
      handle.current?.classList.remove(
        this.theme.class('drag-handle-grab'),
        this.theme.class('drag-handle-grabbing')
      );
      return;
    }
    if (this._isDragging()) {
      handle.current?.classList.add(this.theme.class('drag-handle-grabbing'));
      handle.current?.classList.remove(this.theme.class('drag-handle-grab'));
    } else {
      handle.current?.classList.add(this.theme.class('drag-handle-grab'));
      handle.current?.classList.remove(this.theme.class('drag-handle-grabbing'));
    }
  }
}
