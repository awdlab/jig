/**
 * What a page of `jig-swipe-view` is doing: `active` is at rest or was the last one at rest, `visible` comes into
 * view during a swipe or glide, and `standby` is rendered ahead but out of view.
 */
export type SwipeViewPageState = 'active' | 'visible' | 'standby';

/** The context of the page template. */
export interface SwipeViewContentType {
  /** The index of the page. */
  $implicit: number;
  state: SwipeViewPageState;
}
