import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  type Signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Platform } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { optionalNumberAttribute } from '@awdlab/jig/utils-ng';
import { swipeViewControlTemplate } from '@awdlab/jig-themes/templates/swipe-view';

import { SwipeTrack } from './swipe-track';
import { SwipeViewTemplates } from './swipe-view-templates';

import type { SwipeViewPageState } from './types';

interface PageView {
  /** Where the page sits in the row; counts on past the last page with `loop`, unlike `index`. */
  position: number;
  index: number;
  /** How many pages it is away from the resting place of the track. */
  place: number;
  shown: boolean;
  state: SwipeViewPageState;
}

/**
 * Shows one page of a numbered row and lets a sideways swipe on touch screens page through it, with the
 * neighbouring page following the finger. One template renders every page.
 *
 * @category control
 */
@Component({
  selector: 'jig-swipe-view',
  templateUrl: './swipe-view.html',
  imports: [NgTemplateOutlet, JigPt],
  providers: [provideSelf(JigSwipeView)],
  host: {
    '[attr.data-moving]': 'moving() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '(pointerdown)': '_track.down($event)',
  },
})
export class JigSwipeView extends SwipeViewTemplates {
  protected readonly theme = this.injectThemeTemplate(swipeViewControlTemplate, 'root');

  /**
   * The page shown. A swipe or {@link step} changes it once, on release; writing it shows the page without a glide.
   * @default 0
   */
  public readonly index = model(0);
  /** The first page; unset for no limit. */
  public readonly min = input(undefined, { transform: optionalNumberAttribute });
  /** The last page; unset for no limit. */
  public readonly max = input(undefined, { transform: optionalNumberAttribute });
  /**
   * Continues with the first page after the last one, and the other way round. Needs {@link min} and {@link max}.
   * @default false
   */
  public readonly loop = input(false, { transform: booleanAttribute });
  /**
   * Ignores touches, also one that has not become a swipe yet; {@link step} still works.
   * @default false
   */
  public readonly disabled = input(false, { transform: booleanAttribute });

  private readonly _document = inject(DOCUMENT);
  private readonly _trackElement = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly _pageElements = viewChildren<ElementRef<HTMLElement>>('page');

  /** The first page and the number of pages to loop through; unset without a loop. */
  private readonly _cycle = computed(() => {
    const min = this.min();
    const max = this.max();
    if (!this.loop() || min === undefined || max === undefined || max <= min) return null;
    return { min, count: max - min + 1 };
  });

  /** The place of the shown page in the row; kept while it stands for the same index. */
  private readonly _position = linkedSignal<
    { index: number; cycle: { min: number; count: number } | null },
    number
  >({
    source: () => ({ index: this.index(), cycle: this._cycle() }),
    computation: ({ index }, previous) =>
      previous && this.indexOf(previous.value) === index ? previous.value : index,
  });
  /** The place the swipe or step in progress leads to. */
  private _target = 0;

  /** Turns false by itself when something else changes the page. */
  private readonly _moving = linkedSignal<number, boolean>({
    source: this._position,
    computation: (position, previous) => !!previous?.value && position === this._target,
  });
  /** Whether the pages follow the finger or still glide to their place. */
  public readonly moving: Signal<boolean> = this._moving.asReadonly();

  /** The place the track rests on: the shown page, or the last one at rest while moving. */
  private readonly _rest = linkedSignal<{ position: number; moving: boolean }, number>({
    source: () => ({ position: this._position(), moving: this._moving() }),
    computation: ({ position, moving }, previous) =>
      moving && previous ? previous.value : position,
  });
  /** The page whose neighbours are rendered too. */
  private readonly _neighboursOf = signal<number | null>(null);
  /** The first and last place in view while moving. */
  private readonly _span = signal<readonly [number, number]>([0, 0], {
    equal: (a, b) => a[0] === b[0] && a[1] === b[1],
  });

  /** The rendered places, in order. */
  private readonly _positions = linkedSignal<
    { position: number; near: boolean; moving: boolean },
    number[]
  >({
    source: () => ({
      position: this._position(),
      near: this._neighboursOf() === this._position(),
      moving: this._moving(),
    }),
    computation: ({ position, near, moving }, previous) => {
      const wanted = [position];
      if (near && this.canPage(-1)) wanted.push(position - 1);
      if (near && this.canPage(1)) wanted.push(position + 1);
      // Pages already rendered stay while they are on screen or next to the shown one.
      const kept = (previous?.value ?? []).filter(
        old => !wanted.includes(old) && (moving || (!near && Math.abs(old - position) <= 1))
      );
      return [...wanted, ...kept].sort((a, b) => a - b);
    },
    equal: (a, b) => a.length === b.length && a.every((position, i) => position === b[i]),
  });

  protected readonly pages = computed<PageView[]>(() => {
    const shown = this._position();
    const rest = this._rest();
    const [first, last] = this._span();
    return this._positions().map(position => ({
      position,
      index: this.indexOf(position),
      place: position - rest,
      shown: position === shown,
      state:
        position === rest
          ? 'active'
          : this._moving() && position >= first && position <= last
            ? 'visible'
            : 'standby',
    }));
  });

  protected readonly _track = new SwipeTrack({
    element: () => this._trackElement().nativeElement,
    page: () => this._position() - this._rest(),
    moving: () => this._moving(),
    blocked: () => this.disabled(),
    canPage: direction => this.canPage(direction),
    started: () => {
      this._target = this._position();
      this._neighboursOf.set(this._target);
      this._moving.set(true);
    },
    spanned: (from, to) => {
      const rest = this._rest();
      // Rounded, so a page that only just touches the edge is not in view.
      const [start, end] = [Math.min(from, to) + 0.002, Math.max(from, to) - 0.002];
      this._span.set([rest + Math.floor(start), rest + Math.ceil(end)]);
    },
    paged: (direction, speed) => this.page(direction, speed),
    settled: () => this._moving.set(false),
  });

  constructor() {
    super();
    if (inject(Platform).isBrowser) {
      this.renderNeighboursWhenIdle();
      afterRenderEffect({
        write: () => {
          this._position();
          if (!this._moving()) this._track.rest();
        },
      });
      // Browsers only wait for a swipe to claim the touch if such a listener exists before the finger lands.
      this.element.nativeElement.addEventListener('touchmove', () => undefined, { passive: false });
    }
    inject(DestroyRef).onDestroy(() => this._track.release());
  }

  /** Glides to the next (`1`) or previous (`-1`) page; does nothing past the first or last one. */
  public step(direction: 1 | -1): void {
    if (this.canPage(direction)) this.page(direction);
  }

  private canPage(direction: 1 | -1): boolean {
    if (this._cycle()) return true;
    const limit = direction > 0 ? this.max() : this.min();
    return limit === undefined || (limit - this._position()) * direction > 0;
  }

  private indexOf(position: number): number {
    const cycle = this._cycle();
    if (!cycle) return position;
    const { min, count } = cycle;
    return min + ((((position - min) % count) + count) % count);
  }

  /** Shows the page beside the current one and glides to it from wherever the view is. */
  private page(direction: 1 | -1, speed = 0): void {
    const focused = this._trackElement().nativeElement.contains(this._document.activeElement);
    this._track.release();
    this._target = this._position() + direction;
    this._position.set(this._target);
    this._moving.set(true);
    this.index.set(this.indexOf(this._target));
    afterNextRender(
      () => {
        if (focused) this.focusShown();
        if (this._moving()) this._track.glide(speed);
      },
      { injector: this.injector }
    );
  }

  /** Keeps focus in the view when its page became inert, unless the app has already placed it. */
  private focusShown(): void {
    const page = this._pageElements().find(({ nativeElement }) => !nativeElement.inert);
    if (!page || page.nativeElement.contains(this._document.activeElement)) return;
    page.nativeElement.tabIndex = -1;
    page.nativeElement.focus({ preventScroll: true });
  }

  /** Renders the pages around the shown one once the browser has nothing else to do. */
  private renderNeighboursWhenIdle(): void {
    const win = this._document.defaultView;
    if (!win) return;
    effect(onCleanup => {
      const position = this._position();
      const render = () => this._neighboursOf.set(position);
      if ('requestIdleCallback' in win) {
        const id = win.requestIdleCallback(render, { timeout: 1000 });
        onCleanup(() => win.cancelIdleCallback(id));
      } else {
        const id = setTimeout(render, 100);
        onCleanup(() => clearTimeout(id));
      }
    });
  }
}
