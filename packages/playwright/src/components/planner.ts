import { expect, type Locator } from '@playwright/test';
import { JigPopoverHarness } from './popover.js';
import { JigSelectButtonHarness } from './select-button.js';
import { JigHarness } from '../harness.js';

// Selectors are spelled out so this package needs no dependency on the planner theme template.
const plannerClass = (name: string) => `.jig-planner-${name}`;
const headerClass = (name: string) => `.jig-planner-header-${name}`;
// Items listed in the "+N more" popover are copies of month items, so they are left out.
// So are the months beside the shown one while `swipe` is on.
const ITEM = `[data-item-id]:not([data-ghost]):not(${plannerClass('more-list')} *):not([inert] *)`;

type View = 'day' | 'week' | 'month' | 'year' | 'agenda';
type Point = { x: number; y: number };

/** Drives a `jig-planner`: its items, slots and days, and drag, resize and keyboard edits. */
export class JigPlannerHarness extends JigHarness {
  /** Every item element in the grid, ghosts and the "+N more" list excluded. */
  public readonly items: Locator;
  /** The items listed in the open "+N more" popover. */
  public readonly moreItems: Locator;
  /** The drag previews. */
  public readonly ghosts: Locator;
  public readonly dayHeaders: Locator;
  public readonly allDayBody: Locator;
  public readonly selection: Locator;
  public readonly nowLine: Locator;
  public readonly moreButtons: Locator;
  public readonly morePopover: JigPopoverHarness;
  public readonly decorations: Locator;
  public readonly liveRegion: Locator;
  /** The day sections of the agenda view. */
  public readonly agendaDays: Locator;
  /** The rendered months of the month view, the neighbours of a swipeable planner included. */
  public readonly months: Locator;
  /** The month `date` is in. */
  public readonly shownMonth: Locator;

  constructor(locator: Locator) {
    super(locator);
    this.items = locator.locator(ITEM);
    this.moreItems = locator.locator(`${plannerClass('more-list')} [data-item-id]`);
    this.ghosts = locator.locator('[data-item-id][data-ghost]');
    this.dayHeaders = locator.locator(plannerClass('day-header'));
    this.allDayBody = locator.locator('[data-all-day-body]');
    this.selection = locator.locator(plannerClass('selection'));
    this.nowLine = locator.locator(plannerClass('now-line'));
    this.moreButtons = locator.locator(plannerClass('month-more'));
    this.morePopover = new JigPopoverHarness(locator.locator(plannerClass('more-popover')));
    this.decorations = locator.locator(plannerClass('decoration'));
    this.liveRegion = locator.locator('[aria-live]');
    this.agendaDays = locator.locator(plannerClass('agenda-day'));
    this.months = locator.locator(plannerClass('month'));
    this.shownMonth = locator.locator(`${plannerClass('month')}:not([inert])`);
  }

  /** The item with an id; a multi-day item rendered in several weeks yields several elements. */
  public item(id: string): Locator {
    return this.items.and(this.locator.locator(`[data-item-id="${id}"]`));
  }

  public getItemByIndex(index: number): Locator {
    return this.items.nth(index);
  }

  /** A time-grid slot by column index and minute of the day. */
  public slot(column: number, minute: number): Locator {
    return this.locator.locator(`[data-time-col="${column}"] [data-slot="${minute}"]`);
  }

  /** A time-grid column by index. */
  public getColumnByIndex(index: number): Locator {
    return this.locator.locator(`[data-time-col="${index}"]`);
  }

  /** An agenda day section by index. */
  public getAgendaDayByIndex(index: number): Locator {
    return this.agendaDays.nth(index);
  }

  /** A day cell of the all-day row, month, year or agenda view, by ISO date. */
  public day(date: string): Locator {
    return this.locator.locator(`[data-day="${date}"]:not([inert] *)`).first();
  }

  public async expectView(view: View): Promise<void> {
    await expect(this.locator).toHaveAttribute('data-view', view);
  }

  public async expectItemCount(count: number): Promise<void> {
    await expect(this.items).toHaveCount(count);
  }

  /** Drags an item by its centre with the mouse to a point or onto another element. */
  public async dragItem(id: string, to: Locator | Point): Promise<void> {
    const from = await center(this.item(id).first());
    await this.drag(from, isPoint(to) ? to : await center(to));
  }

  /** Drags an item's resize handle (`end` by default) to a point or onto another element. */
  public async resizeItem(
    id: string,
    to: Locator | Point,
    edge: 'start' | 'end' = 'end'
  ): Promise<void> {
    const handle = this.item(id).first().locator(`[data-edge="${edge}"]`);
    await handle.hover({ force: true });
    await this.drag(await center(handle), isPoint(to) ? to : await center(to));
  }

  /** Drags across empty slots or days, from the first element to the second. */
  public async selectRange(from: Locator, to: Locator): Promise<void> {
    await this.drag(await center(from, 0.25), await center(to, 0.75));
  }

  /** Presses with the mouse at `from`, moves past the drag threshold to `to` and releases. */
  public async drag(from: Point, to: Point): Promise<void> {
    const mouse = this.page.mouse;
    await mouse.move(from.x, from.y);
    await mouse.down();
    await mouse.move(from.x + 6, from.y + 6, { steps: 2 });
    await mouse.move(to.x, to.y, { steps: 8 });
    await mouse.up();
  }

  /** Dispatches a touch pointer event at a point; moves and releases go to the window, like captured touches. */
  public async touch(
    type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
    { x, y }: Point,
    pointerId = 1
  ): Promise<void> {
    await this.locator.evaluate(
      (host, [name, clientX, clientY, id]) => {
        const target =
          name === 'pointerdown' ? (document.elementFromPoint(clientX, clientY) ?? host) : window;
        target.dispatchEvent(
          new PointerEvent(name, {
            pointerId: id,
            pointerType: 'touch',
            isPrimary: id === 1,
            clientX,
            clientY,
            bubbles: true,
            cancelable: true,
          })
        );
      },
      [type, x, y, pointerId] as const
    );
  }

  /** Swipes the view sideways by `dx` px within a few frames; `hold` ms before the release make it a slow swipe, and without `release` the finger stays down. */
  public async swipe(dx: number, { hold = 0, release = true } = {}): Promise<void> {
    await this.locator.evaluate(
      async (host, [distance, pause, lift]) => {
        const rect = host.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const clientY = rect.top + rect.height / 2;
        const send = (target: EventTarget, name: string, clientX: number) =>
          target.dispatchEvent(
            new PointerEvent(name, {
              pointerId: 1,
              pointerType: 'touch',
              isPrimary: true,
              clientX,
              clientY,
              bubbles: true,
              cancelable: true,
            })
          );
        const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
        send(document.elementFromPoint(x, clientY) ?? host, 'pointerdown', x);
        for (const share of [0.1, 0.4, 0.7, 1]) {
          await wait(8);
          send(window, 'pointermove', x + distance * share);
        }
        if (pause) await wait(pause);
        if (lift) send(window, 'pointerup', x + distance);
      },
      [dx, hold, release] as const
    );
  }

  /** Runs an action that pages a swipeable month view and stops its glide part-way, at `progress` from 0 to 1. */
  public async holdGlide(progress: number, page: () => Promise<void>): Promise<void> {
    await this.locator.evaluate((host, share) => {
      host.addEventListener(
        'transitionrun',
        event => {
          const [glide] = (event.target as HTMLElement).getAnimations();
          if (!glide) return;
          glide.pause();
          glide.currentTime = Number(glide.effect?.getComputedTiming().endTime ?? 0) * share;
        },
        { once: true }
      );
    }, progress);
    await page();
    await expect(this.locator).toHaveAttribute('data-swiping', '');
    await expect
      .poll(() =>
        this.locator.evaluate(host =>
          host.getAnimations({ subtree: true }).some(animation => animation.playState === 'paused')
        )
      )
      .toBe(true);
  }

  public async openMore(index = 0): Promise<void> {
    await this.moreButtons.nth(index).click();
    await this.morePopover.expectOpened();
  }
}

/** Drives a `jig-planner-header`. */
export class JigPlannerHeaderHarness extends JigHarness {
  public readonly today: Locator;
  public readonly previous: Locator;
  public readonly next: Locator;
  public readonly title: Locator;
  public readonly viewSwitch: JigSelectButtonHarness;

  constructor(locator: Locator) {
    super(locator);
    this.today = locator.locator(headerClass('today'));
    this.previous = locator.locator(headerClass('previous'));
    this.next = locator.locator(headerClass('next'));
    this.title = locator.locator(headerClass('title'));
    this.viewSwitch = new JigSelectButtonHarness(locator.locator(headerClass('view-switch')));
  }

  public async expectTitle(title: string): Promise<void> {
    await expect(this.title).toHaveText(title);
  }

  /** Picks a view in the switch by its position: day, week, month, year, agenda by default. */
  public async selectViewByIndex(index: number): Promise<void> {
    await this.viewSwitch.clickButtonByIndex(index);
  }
}

async function center(locator: Locator, yFraction = 0.5): Promise<Point> {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Element has no bounding box');
  return { x: box.x + box.width / 2, y: box.y + box.height * yFraction };
}

function isPoint(target: Locator | Point): target is Point {
  return 'x' in target && typeof target.x === 'number';
}
