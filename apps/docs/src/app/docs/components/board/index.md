A Kanban board: `<jig-board>` renders columns of cards that move by mouse, touch or
keyboard. The board never changes its inputs. It emits `cardMoved` with the card, the
target column and the target index, and you apply the move to your own model, usually
with the `applyBoardMove` helper.

Cards are plain objects with an `id`, a `columnId` and an optional `title`; their array
order is the display order within a column. Extend `BoardCard` with your own fields and
render them through the `#card` template.

### Basic Usage

Drag a card to another column or position. With `columnsMovable` the column headers can be
dragged too, or moved by keyboard from the move handle each header then shows, and
`columnMoved` is applied with `applyBoardColumnMove`. Give the board a
height and each column scrolls on its own; the board scrolls sideways when the columns
do not fit.

{{ demo: Demo_Board_Basic }}

### Column limits

A column's `limit` is a soft limit: it is shown next to the card count and the column is
marked with `data-over-limit` when it holds more cards, but a drop is never refused. Enforce
a hard limit by ignoring `cardMoved` in your handler.

A column's `shown` caps how many cards it renders: the rest sit behind a "Show more" button
that reveals `showMoreStep` more per click (`shown` when unset). The header and footer `count`
stays the full total. Hidden cards always come after the shown ones, so `cardMoved`'s `index`
still counts from the top of the column. Set `labelShowMore` to change the button label.

{{ demo: Demo_Board_Limits }}

### Custom cards

Project a `#card` template to render the content of a card. The card element stays the single
tab stop, and interactive elements inside it (checkboxes, buttons, links) keep their own
clicks and keys without starting a drag. `#columnHeader` and `#columnFooter` templates work
the same way.

{{ demo: Demo_Board_CustomCard }}

### Read-only

With `readonly` the board cannot be moved and hides the add buttons. A click or Enter on a card
still emits `cardClicked`.

{{ demo: Demo_Board_Readonly }}

### Touch

A drag starts after a 300 ms long press, so a swipe still scrolls the page and the board. On
narrow screens the columns snap into view one at a time.

Holding a dragged card near an edge scrolls the board sideways and the column up or down. Once the
column cannot scroll further, or when it has no scrolling of its own, the page scrolls instead (or
the closest scrolling container). A card let go between two columns, or just beside the first or
last one, lands in the nearest column; anywhere else off the board the move is cancelled.
