`jig-swipe-view` shows one page of a numbered row. On a touch screen a sideways swipe pages it,
with the neighbouring page following the finger; `step()` glides the same way for buttons.

One template renders every page, and the shown page's neighbours are rendered ahead while the
browser is idle. So keep fixed `id`s out of the template.

### Basic Usage

Bind `index` and map it to your content, for example an offset from the current week. A swipe
changes it once, on release. Writing it yourself shows the page at once, without a glide.

Swiping needs a touch screen, so always offer buttons that call `step(-1)` and `step(1)`.

{{ demo: Demo_SwipeView_Base }}

### Limits and Loop

`min` and `max` are the first and last page. There the page resists the finger and springs back.
With `loop`, the first page follows the last one instead, and `index` stays between the two.
`loop` needs both limits.

{{ demo: Demo_SwipeView_Loop }}

### Expensive Pages

The template also gets the page's `state`, so a page can show less until it is needed:

- `active`: at rest, or the last page that was at rest while the view moves.
- `visible`: coming into view during a swipe or glide.
- `standby`: rendered ahead, out of view.

After a swipe is released, the old page stays `active` until the new one has come to rest. Content
shown only when `active` is therefore never rendered during the movement.

{{ demo: Demo_SwipeView_State }}

### Other Gestures

- While `disabled` is on, the view ignores touches and drops one that has not become a swipe yet.
  Turn it on while another gesture runs, such as a drag after a long press.
- Content that scrolls sideways (`overflow-x: auto` or `scroll`) scrolls first; a swipe that starts
  at its edge pages.
- Content that handles sideways touches itself, such as a slider, keeps them with `(pointerdown)="$event.stopPropagation()"`.
- `moving` tells whether the pages follow the finger or still glide; the element carries
  `data-moving` meanwhile.

### Height

The view is as tall as the shown page and takes the new page's height when a swipe is released.
Give it a height to keep it constant; the pages then fill it.

### Styling the Movement

| Property                    | Default                            | Meaning                                                      |
| --------------------------- | ---------------------------------- | ------------------------------------------------------------ |
| `--jig-swipe-view-duration` | `250ms`                            | How long a page glides to its place; a fast flick is faster. |
| `--jig-swipe-view-easing`   | `cubic-bezier(0.25, 0.75, 0.4, 1)` | The easing of that movement.                                 |

Nothing glides under `prefers-reduced-motion: reduce`.
