/** Outline focus ring for interactive material parts; `color` tints it (defaults to primary). */
export function focusRing(
  v: (name: 'color.primary.foreground') => string,
  color = v('color.primary.foreground')
): string {
  return `
    outline: 2px solid ${color};
    outline-offset: 2px;
  `;
}
