import type { JigIconKey } from '@awdlab/jig/icon';
import type { CustomColor, CustomKind, IconType } from '@awdlab/jig-custom-types';

export type JigActionButtonConfig<T = unknown> = {
  label: string | (() => string);
  /**
   * Accessible name, for when the {@link JigActionButtonConfig.label} alone is ambiguous, e.g. several "Undo" buttons.
   * Start it with the visible label, so voice control users can still say what they see.
   * @default label
   */
  ariaLabel?: string | (() => string);
  value: T;
  /** Runs on click, or on the keyboard {@link JigActionButtonConfig.shortcut}, where no pointer event exists. */
  action?: (event?: PointerEvent) => void;
  /**
   * Shortcut config string, e.g. `mod+s`. Registered with the nearest ancestor
   * `[jigKeyboardShortcut]` scope, so it fires only while focus is inside that container.
   */
  shortcut?: string;
  icon?: IconType;
  defaultIcon?: JigIconKey;
  kind?: CustomKind<'button'>;
  color?: CustomColor;
  disabled?: boolean;
  /** Gives this button the initial focus when the dialog it is a footer button of opens. */
  autofocus?: boolean;
  testId?: string;
};
