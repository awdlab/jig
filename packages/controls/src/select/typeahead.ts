import { maybeCallback } from '@awdlab/jig/utils';

import type { JigItem } from '@awdlab/jig/api';

/** Pause in ms after which the next character starts a new search. */
export const TYPEAHEAD_PAUSE = 500;

/**
 * The next enabled item whose label starts with `typed`, searched from `currentIndex` and wrapping
 * around. Longer text may stay on the current item, a repeated letter steps through its matches.
 */
export function findByTypedText<T extends JigItem>(
  items: readonly T[],
  typed: string,
  currentIndex: number
): T | undefined {
  const find = (text: string, from: number) =>
    [...items.slice(from), ...items.slice(0, from)].find(
      item =>
        !item.disabled &&
        (maybeCallback(item.label) ?? '').trim().toLowerCase().startsWith(text.toLowerCase())
    );
  const next = currentIndex + 1;
  const first = typed.charAt(0);
  if (typed.length === 1) {
    return find(first, next);
  }
  const match = find(typed, Math.max(0, currentIndex));
  const repeated = typed === first.repeat(typed.length);
  return match ?? (repeated ? find(first, next) : undefined);
}
