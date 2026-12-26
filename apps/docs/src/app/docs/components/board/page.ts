import { JigDocsBoardPlayground } from './playground';
import { Demo_Board_Basic } from '../../../demos/board/basic';
import { Demo_Board_CustomCard } from '../../../demos/board/custom-card';
import { Demo_Board_Limits } from '../../../demos/board/limits';
import { Demo_Board_Readonly } from '../../../demos/board/readonly';
import { i18nKeys } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const BoardPage: JigDocsPage = {
  title: `Board`,
  beta: true,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,

      title: 'Examples',
      mdFile: 'components/board/index.md',
      components: [Demo_Board_Basic, Demo_Board_Limits, Demo_Board_CustomCard, Demo_Board_Readonly],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsBoardPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/board/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/board/a11y.md' },
    i18nKeys('board', {
      addCard: 'Label of the button that requests a new card in a column.',
      addColumn: 'Label of the button that requests a new column.',
      instructions: 'Keyboard instructions read to screen reader users when a card is focused.',
      openInstructions:
        'Read when a card is focused, also in readonly mode: Enter opens the card, if the app handles `cardClicked`.',
      grabbed:
        'Announcement when a card is picked up. Receives `title`, `column`, `position` and `total`.',
      moved:
        'Announcement after an arrow key moves the picked-up card. Receives `title`, `column`, `position` and `total`.',
      dropped:
        'Announcement when a card is dropped. Receives `title`, `column`, `position` and `total`.',
      cancelled: 'Announcement when a move is cancelled. Receives `title`.',
      columnMove: 'Label of the move handle in a column header. Receives `title`.',
      columnInstructions:
        'Keyboard instructions read to screen reader users when a column move handle is focused.',
      columnGrabbed:
        'Announcement when a column is picked up. Receives `title`, `position` and `total`.',
      columnMoved:
        'Announcement after an arrow key moves the picked-up column. Receives `title`, `position` and `total`.',
      columnDropped:
        'Announcement when a column is dropped. Receives `title`, `position` and `total`.',
      columnCancelled: 'Announcement when a column move is cancelled. Receives `title`.',
      showMore: 'Label of the button that reveals hidden cards of a column with `shown`.',
    }),
  ],
};
