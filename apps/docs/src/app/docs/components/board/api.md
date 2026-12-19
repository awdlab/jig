### Board API

{{ api: board/board JigBoard }}

`focusCard(id)` focuses a card after the next render, for example after the app applied a `cardMoved` or added a card.

### Model helpers

All exported from `@awdlab/jig/board`. They return new arrays and never mutate their input.

| Function                                               | Description                                                                  |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `applyBoardMove(cards, move: BoardCardMove)`           | Moves the card into `toColumnId` at `index`, counted without the moved card. |
| `applyBoardColumnMove(columns, move: BoardColumnMove)` | Moves the column to `index`, counted without the moved column.               |

| `BoardCard` | Type     | Description                                        |
| ----------- | -------- | -------------------------------------------------- |
| `id`        | `string` | Unique id of the card.                             |
| `columnId`  | `string` | Id of the column the card lives in.                |
| `title`     | `string` | Optional title shown by the default card template. |

| `BoardColumn`  | Type     | Description                                                                        |
| -------------- | -------- | ---------------------------------------------------------------------------------- |
| `id`           | `string` | Unique id of the column.                                                           |
| `title`        | `string` | Title shown in the column header.                                                  |
| `limit`        | `number` | Optional soft card limit, shown in the header and never enforced.                  |
| `shown`        | `number` | Optional number of cards shown at first; the rest sit behind a "Show more" button. |
| `showMoreStep` | `number` | Number of cards each "Show more" click reveals; defaults to `shown`.               |
