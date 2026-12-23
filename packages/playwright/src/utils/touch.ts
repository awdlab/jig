import { expect, type Locator } from '@playwright/test';

export type Point = { x: number; y: number };
export type TouchType = 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel';
export type SwipeOptions = { hold?: number; release?: boolean };

/** Dispatches a touch pointer event at a point; moves and releases go to the window, like captured touches. */
export async function dispatchTouch(
  host: Locator,
  type: TouchType,
  { x, y }: Point,
  pointerId = 1
): Promise<void> {
  await host.evaluate(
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

/** Swipes sideways from the middle of `host` by `dx` px within a few frames. */
export async function swipeSideways(
  host: Locator,
  dx: number,
  { hold = 0, release = true }: SwipeOptions = {}
): Promise<void> {
  await host.evaluate(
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

/** Runs an action that pages a swipe view in `host` and stops its glide part-way, at `progress` from 0 to 1. */
export async function holdGlide(
  host: Locator,
  progress: number,
  page: () => Promise<void>
): Promise<void> {
  await host.evaluate((host, share) => {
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
  await expect
    .poll(() =>
      host.evaluate(host =>
        host.getAnimations({ subtree: true }).some(animation => animation.playState === 'paused')
      )
    )
    .toBe(true);
}
