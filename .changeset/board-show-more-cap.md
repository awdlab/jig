---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-19T02:10:00.000Z -->

**`jig-board` columns can cap their cards behind a "Show more" button.** `BoardColumn.shown` sets how many cards a column renders at first and `showMoreStep` how many more each click reveals (`shown` when unset); the header and footer `count` stays the full total. The button is a `jigButton` with the new theme class `show-more`, labelled by the `board.showMore` translation or the new `showMoreLabel` input (a string, or a function of the hidden count for a label that names it). Drops and keyboard moves land among the shown cards, so `cardMoved`'s `index` still counts from the top. `JigBoardColumnHarness` gains `showMoreButton`.
