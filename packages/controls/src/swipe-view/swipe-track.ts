import { isRtl } from '@awdlab/jig/api/ng';

/** The finger travel that tells a swipe from a tap or a long press. */
const SWIPE_SLOP = 8;
/** The speed in px/ms from which a release pages whatever the distance. */
const FLICK_SPEED = 0.35;
/** The share of the width a slow swipe has to cover to page. */
const PAGE_SHARE = 0.4;
/** The ratio of up/down to sideways travel up to which a touch is a swipe (60°), as thumbs start in an arc. */
const SWIPE_SLANT = 1.7;
/** The ratio from which it scrolls the page (72°). */
const SCROLL_SLANT = 3;
/** The travel after which a touch between the two scrolls the page. */
const UNDECIDED_TRAVEL = 30;
/** How far back in ms the release speed is measured. */
const SPEED_WINDOW = 80;
/** The start of the easing is about this many times faster than its average. */
const EASING_START = 3;
/** How much of the finger's way a page goes past the first or last one. */
const EDGE_SHARE = 0.3;

/** What a {@link SwipeTrack} needs from its owner. */
export interface SwipeTrackOwner {
  /** The element that carries the pages side by side. */
  element(): HTMLElement | undefined;
  /** The shown page, counted from the page the track rests on. */
  page(): number;
  /** Whether the pages move, or will once a page change is drawn. */
  moving(): boolean;
  /** Whether another gesture already owns the touch. */
  blocked(): boolean;
  /** Whether there is a next (`1`) or previous (`-1`) page. */
  canPage(direction: 1 | -1): boolean;
  /** The view starts to follow the finger. */
  started(): void;
  /** The finger let go far or fast enough to show the next (`1`) or previous (`-1`) page; `speed` is for {@link SwipeTrack.glide}. */
  paged(direction: 1 | -1, speed: number): void;
  /** The view shows, or is about to pass, everything between two places, counted like {@link page}. */
  spanned(from: number, to: number): void;
  /** The view came to a stop on the shown page. */
  settled(): void;
}

interface SwipeTouch {
  id: number;
  x: number;
  y: number;
  target: Element | null;
  /** The distance of the shown page from its place when the touch began. */
  origin: number;
  offset: number;
  width: number;
  following: boolean;
  /** The touch turned out to be a swipe. */
  claimed: boolean;
  /** The page must not scroll: the touch is a swipe or may still become one. */
  held: boolean;
  samples: { x: number; time: number }[];
}

/** Moves a row of pages with a sideways touch and glides to a page on release. */
export class SwipeTrack {
  private readonly _owner: SwipeTrackOwner;
  private _touch: SwipeTouch | null = null;
  private _run = 0;
  private _unlisten: AbortController | null = null;

  constructor(owner: SwipeTrackOwner) {
    this._owner = owner;
  }

  /** Starts watching a touch. */
  public down(event: PointerEvent): void {
    const element = this._owner.element();
    if (!element || event.pointerType !== 'touch') return;
    if (this._touch) {
      this.cancel();
      return;
    }
    if (!event.isPrimary || this._owner.blocked()) return;
    const tookOver = this._owner.moving();
    const width = element.clientWidth || 1;
    const origin = tookOver ? this.position(element) + this.placeOf(this._owner.page(), width) : 0;
    this._touch = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      target: event.target instanceof Element ? event.target : null,
      origin,
      offset: origin,
      width,
      following: tookOver,
      claimed: false,
      held: false,
      samples: [{ x: event.clientX, time: event.timeStamp }],
    };
    if (tookOver) this.follow(origin);
    this.listen(element, event.target ?? element);
  }

  /** Lets go of the touch and the glide in progress, as a {@link glide} to another page follows. */
  public release(): void {
    this.drop();
    this._run++;
  }

  /** Animates to the shown page from wherever the view is; `speed` in px/ms shortens the way. */
  public glide(speed = 0): void {
    const element = this._owner.element();
    // A touch that landed since the page changed has caught the pages.
    if (!element || this._touch) return;
    const run = ++this._run;
    const width = element.clientWidth || 1;
    const target = this.placeOf(this._owner.page(), width);
    const from = this.position(element);
    const distance = Math.abs(from + target);
    const style = element.style;
    if (speed) {
      style.setProperty('--_swipe-view-limit', `${(EASING_START * distance) / speed}ms`);
    } else {
      style.removeProperty('--_swipe-view-limit');
    }
    this._owner.spanned((-from / width) * this.sign(), this._owner.page());
    style.transition = '';
    style.translate = `${(-target / width) * 100}%`;
    const finish = () => {
      if (run !== this._run) return;
      this._owner.settled();
    };
    // Without a running transition (reduced motion, already in place) there is nothing to wait for.
    const running = element.getAnimations();
    if (running.length) Promise.all(running.map(a => a.finished)).then(finish, () => undefined);
    else finish();
  }

  /** Puts the track back in place without any movement and forgets the touch. */
  public rest(): void {
    this.release();
    const style = this._owner.element()?.style;
    if (!style) return;
    style.transition = 'none';
    style.translate = '';
  }

  private listen(element: HTMLElement, target: EventTarget): void {
    const win = element.ownerDocument.defaultView;
    if (!win) return;
    this._unlisten = new AbortController();
    const { signal } = this._unlisten;
    win.addEventListener('pointermove', e => this.move(e), { signal });
    win.addEventListener('pointerup', e => this.up(e), { signal });
    win.addEventListener(
      'pointercancel',
      e => {
        if (e.pointerId === this._touch?.id) this.cancel();
      },
      { signal }
    );
    // On the touched element itself, since its touch events no longer bubble once it leaves the page.
    target.addEventListener(
      'touchmove',
      e => {
        if (this._touch?.held && e.cancelable) e.preventDefault();
      },
      { signal, passive: false }
    );
  }

  private move(event: PointerEvent): void {
    const touch = this._touch;
    if (!touch || event.pointerId !== touch.id) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    if (!touch.claimed) {
      const distance = Math.hypot(dx, dy);
      const slant = Math.abs(dy / dx);
      if (distance < SWIPE_SLOP) return;
      const undecided = slant < SCROLL_SLANT && distance < UNDECIDED_TRAVEL;
      const scrolls = !touch.following && this.scrollsInside(touch.target, dx);
      if (this._owner.blocked() || scrolls || (slant > SWIPE_SLANT && !undecided)) {
        this.cancel();
        return;
      }
      touch.held = true;
      if (slant > SWIPE_SLANT) return;
      touch.claimed = true;
      if (!touch.following) this._owner.started();
      touch.following = true;
    }
    touch.samples.push({ x: event.clientX, time: event.timeStamp });
    const low = Math.min(-touch.width, touch.origin);
    const high = Math.max(touch.width, touch.origin);
    const offset = Math.min(high, Math.max(low, touch.origin + dx));
    const start = Math.sign(touch.origin) === Math.sign(offset) ? touch.origin : 0;
    touch.offset = this._owner.canPage(this.towards(offset))
      ? offset
      : start + (offset - start) * EDGE_SHARE;
    this.follow(touch.offset);
  }

  /** Whether something between the touched element and the track can still scroll along with the finger. */
  private scrollsInside(target: Element | null, dx: number): boolean {
    const track = this._owner.element();
    for (let el = target; el && el !== track; el = el.parentElement) {
      const room = el.scrollWidth - el.clientWidth;
      if (room <= 1 || !/auto|scroll/.test(getComputedStyle(el).overflowX)) continue;
      const fromLeft = el.scrollLeft + (isRtl(el) ? room : 0);
      if (dx > 0 ? fromLeft > 1 : fromLeft < room - 1) return true;
    }
    return false;
  }

  private up(event: PointerEvent): void {
    const touch = this._touch;
    if (!touch || event.pointerId !== touch.id) return;
    if (!touch.following) {
      this.drop();
      return;
    }
    this.swallowClick();
    const travel = event.clientX - touch.x;
    const recent = touch.samples.filter(s => event.timeStamp - s.time <= SPEED_WINDOW);
    const first = recent[0];
    const elapsed = first ? event.timeStamp - first.time : 0;
    const speed = first && elapsed > 0 ? (event.clientX - first.x) / elapsed : 0;
    const flick = Math.abs(speed) >= FLICK_SPEED;
    // A finger that turned back, or caught a moving page without going its way, returns to the shown page.
    const heading = Math.sign(flick ? speed : touch.offset);
    const pages = flick || Math.abs(touch.offset) > touch.width * PAGE_SHARE;
    const side = pages && heading === Math.sign(travel) ? heading : 0;
    const release = flick ? Math.abs(speed) : 0;
    this.drop();
    const direction = this.towards(side);
    if (side && this._owner.canPage(direction)) this._owner.paged(direction, release);
    else this.glide(release);
  }

  private cancel(): void {
    const following = this._touch?.following;
    this.drop();
    if (following) this.glide();
  }

  private drop(): void {
    this._unlisten?.abort();
    this._unlisten = null;
    this._touch = null;
  }

  /** Shows the track `offset` px away from the shown page. */
  private follow(offset: number): void {
    const element = this._owner.element();
    if (!element) return;
    this._run++;
    const width = element.clientWidth || 1;
    const page = this._owner.page();
    const place = this.placeOf(page, width);
    const shown = page - (offset / width) * this.sign();
    this._owner.spanned(shown, shown);
    element.style.transition = 'none';
    element.style.translate = `${offset - place}px`;
  }

  /** Keeps the click after a swipe from reaching what is under the finger. */
  private swallowClick(): void {
    const element = this._owner.element();
    if (!element) return;
    const swallow = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    element.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => element.removeEventListener('click', swallow, { capture: true }), 50);
  }

  /** Where the track is drawn, in px from its layout place. */
  private position(element: HTMLElement): number {
    const parent = element.offsetParent;
    if (!parent) return 0;
    const layout = parent.getBoundingClientRect().left + parent.clientLeft + element.offsetLeft;
    return element.getBoundingClientRect().left - layout;
  }

  /** How far a page lies from the resting place, in px to the right. */
  private placeOf(page: number, width: number): number {
    return page * width * this.sign();
  }

  /** The page a sideways offset uncovers. */
  private towards(offset: number): 1 | -1 {
    return offset * this.sign() > 0 ? -1 : 1;
  }

  private sign(): 1 | -1 {
    const element = this._owner.element();
    return element && isRtl(element) ? -1 : 1;
  }
}
