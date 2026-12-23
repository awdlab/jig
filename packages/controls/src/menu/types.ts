import type { JigActionItem } from '@awdlab/jig/api';

export type MenuItem = MenuItemDefault | MenuItemSeparator;

export type MenuItemDefault = Omit<JigActionItem, 'children'> & {
  /**
   * Whether the item is a choice: `radio` for one of several, `checkbox` for an on/off setting.
   * Defaults to `checkbox` when `checked` is set. Ignored for items with `children`.
   */
  type?: 'radio' | 'checkbox';
  /** Whether the item is checked. The menu only shows the state; update it in the `callback`. */
  checked?: boolean;
  children?: MenuItemDefault[];
};

export type MenuItemSeparator = {
  separator: true;
};
