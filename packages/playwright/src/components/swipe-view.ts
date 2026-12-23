import { swipeViewControlTemplate } from '@awdlab/jig/themes/templates/swipe-view';
import { expect, type Locator } from '@playwright/test';
import { JigHarness } from '../harness.js';
import { themeClasses } from '../utils/theme.js';
import {
  dispatchTouch,
  holdGlide,
  swipeSideways,
  type Point,
  type SwipeOptions,
  type TouchType,
} from '../utils/touch.js';

/** Drives a `jig-swipe-view`: its rendered pages, touches and swipes. */
export class JigSwipeViewHarness extends JigHarness {
  public readonly classes = themeClasses(swipeViewControlTemplate);
  /** The rendered pages in order, the neighbours of the shown one included. */
  public readonly pages: Locator;
  /** The page at `index`. */
  public readonly shownPage: Locator;

  constructor(locator: Locator) {
    super(locator);
    this.pages = locator.locator(this.classes.page);
    this.shownPage = locator.locator(`${this.classes.page}:not([inert])`);
  }

  /** Waits until the view is moving or at rest. */
  public async expectMoving(moving = true): Promise<void> {
    if (moving) await expect(this.locator).toHaveAttribute('data-moving', '');
    else await expect(this.locator).not.toHaveAttribute('data-moving');
  }

  /** Expects the state of every rendered page, in order. */
  public async expectStates(...states: ('active' | 'visible' | 'standby')[]): Promise<void> {
    await expect
      .poll(() => this.pages.evaluateAll(pages => pages.map(p => p.getAttribute('data-state'))))
      .toEqual(states);
  }

  /** Dispatches a touch pointer event at a point; moves and releases go to the window, like captured touches. */
  public touch(type: TouchType, point: Point, pointerId = 1): Promise<void> {
    return dispatchTouch(this.locator, type, point, pointerId);
  }

  /** Swipes sideways by `dx` px within a few frames; `hold` ms before the release make it a slow swipe, and without `release` the finger stays down. */
  public swipe(dx: number, options?: SwipeOptions): Promise<void> {
    return swipeSideways(this.locator, dx, options);
  }

  /** Runs an action that pages the view and stops its glide part-way, at `progress` from 0 to 1. */
  public holdGlide(progress: number, page: () => Promise<void>): Promise<void> {
    return holdGlide(this.locator, progress, page);
  }
}
