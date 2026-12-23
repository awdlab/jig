import { isRtl } from '@awdlab/jig/api/ng';

/** The finger travel that tells a swipe from a tap or a long press. */
const SWIPE_SLOP = 8;
/** The speed in px/ms from which a release pages whatever the distance. */
const FLICK_SPEED = 0.35;
/** The share of the width a slow swipe has to cover to page. */
const PAGE_SHARE = 0.4;
/** How far back in ms the release speed is measured. */
const SPEED_WINDOW = 80;
/** The start of the easing is about this many times faster than its average. */
const EASING_START = 3;

/** What a {@link SwipeTrack} needs from its owner. */
export interface SwipeTrackOwner {
  /** The element that carries the pages side by side. */
  element(): HTMLElement | undefined;
  /** The shown page, counted from the page the track rests on. */
  page(): number;
  /** Whether another gesture already owns the touch. */
  blocked(): boolean;
  /** The view starts to follow the finger. */
  started(): void;
  /** The finger let go far or fast enough to show the next (`1`) or previous (`-1`) page; `speed` is for {@link SwipeTrack.glide}. */
  paged(direction: 1 | -1, speed: number): void;
  /** The view came to a stop on the shown page. */
  settled(): void;
}

interface SwipeTouch {
  id: number;
  x: number;
  y: number;
  /** The distance of the shown page from its place when the touch began. */
  origin: number;
  offset: number;
  width: number;
  following: boolean;
  tookOver: boolean;
  samples: { x: number; time: number }[];
}

/** Moves a row of pages with a sideways touch and glides to a page on release. */
export class SwipeTrack {
  private readonly _owner: SwipeTrackOwner;
  private _touch: SwipeTouch | null = null;
  private _gliding = false;
  private _run = 0;
  private _unlisten: AbortController | null = null;

  constructor(owner: SwipeTrackOwner) {
    this._owner = owner;
  }

  /** Starts watching a touch; `true` when it caught the view while it was still moving. */
  public down(event: PointerEvent): boolean {
    const element = this._owner.element();
    if (!element || event.pointerType !== 'touch') return false;
    if (this._touch) {
      this.cancel();
      return true;
    }
    if (!event.isPrimary) return false;
    const tookOver = this._gliding;
    const width = element.clientWidth || 1;
    const origin = tookOver ? this.position(element) + this.placeOf(this._owner.page(), width) : 0;
    this._touch = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      origin,
      offset: origin,
      width,
      following: tookOver,
      tookOver,
      samples: [{ x: event.clientX, time: event.timeStamp }],
    };
    if (tookOver) this.follow(origin);
    this.listen(element);
    return tookOver;
  }

  /** Animates to the shown page from wherever the view is; `speed` in px/ms shortens the way. */
  public glide(speed = 0): void {
    const element = this._owner.element();
    if (!element) return;
    this.drop();
    const run = ++this._run;
    const width = element.clientWidth || 1;
    const target = this.placeOf(this._owner.page(), width);
    const distance = Math.abs(this.position(element) + target);
    const style = element.style;
    if (speed) {
      style.setProperty('--_planner-swipe-limit', `${(EASING_START * distance) / speed}ms`);
    } else {
      style.removeProperty('--_planner-swipe-limit');
    }
    this._gliding = true;
    style.transition = '';
    style.translate = `${(-target / width) * 100}%`;
    const finish = () => {
      if (run !== this._run) return;
      this._gliding = false;
      this._owner.settled();
    };
    // Without a running transition (reduced motion, already in place) there is nothing to wait for.
    const running = element.getAnimations();
    if (running.length) Promise.all(running.map(a => a.finished)).then(finish, () => undefined);
    else finish();
  }

  /** Puts the track back in place without any movement and forgets the touch. */
  public rest(): void {
    this.drop();
    this._run++;
    this._gliding = false;
    const style = this._owner.element()?.style;
    if (!style) return;
    style.transition = 'none';
    style.translate = '';
  }

  public destroy(): void {
    this.drop();
    this._run++;
  }

  private listen(element: HTMLElement): void {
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
    win.addEventListener(
      'touchmove',
      e => {
        if (this._touch?.following && e.cancelable) e.preventDefault();
      },
      { signal, passive: false }
    );
  }

  private move(event: PointerEvent): void {
    const touch = this._touch;
    if (!touch || event.pointerId !== touch.id) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    if (!touch.following) {
      if (Math.hypot(dx, dy) < SWIPE_SLOP) return;
      if (Math.abs(dx) <= Math.abs(dy) || this._owner.blocked()) {
        this.drop();
        return;
      }
      touch.following = true;
      this._owner.started();
    }
    touch.samples.push({ x: event.clientX, time: event.timeStamp });
    const low = Math.min(-touch.width, touch.origin);
    const high = Math.max(touch.width, touch.origin);
    touch.offset = Math.min(high, Math.max(low, touch.origin + dx));
    this.follow(touch.offset);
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
    let side = 0;
    if (flick) side = Math.sign(speed) === Math.sign(travel) ? Math.sign(speed) : 0;
    else if (touch.tookOver && Math.abs(travel) < SWIPE_SLOP) side = 0;
    else if (Math.abs(touch.offset) > touch.width * PAGE_SHARE) side = Math.sign(touch.offset);
    const release = flick ? Math.abs(speed) : 0;
    this.drop();
    if (side) this._owner.paged(side * this.sign() > 0 ? -1 : 1, release);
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
    this._gliding = false;
    const place = this.placeOf(this._owner.page(), element.clientWidth || 1);
    element.style.transition = 'none';
    element.style.translate = `${offset - place}px`;
  }

  /** Keeps the click after a swipe from reaching the item or day under the finger. */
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

  private sign(): 1 | -1 {
    const element = this._owner.element();
    return element && isRtl(element) ? -1 : 1;
  }
}
