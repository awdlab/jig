import type { Node } from '@tiptap/pm/model';
import type { EditorState } from '@tiptap/pm/state';

const BLOCKS =
  'p, div, h1, h2, h3, h4, h5, h6, ul, ol, dl, blockquote, pre, hr, section, article, table';

/** Replaces each table in `html` by one block per row, so the text of its cells stays apart. */
export function flattenTables(html: string): string {
  if (!/<table/i.test(html)) return html;
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  // Inner tables first, so they count as blocks of the outer cell.
  for (const table of [...body.querySelectorAll('table')].reverse()) {
    const rows = [...table.rows].map(row => flattenRow([...row.cells]));
    table.replaceWith(...(table.caption ? [block(table.caption)] : []), ...rows);
  }
  return body.innerHTML;
}

function flattenRow(cells: HTMLTableCellElement[]): HTMLElement {
  const row = document.createElement('div');
  if (cells.some(cell => cell.querySelector(BLOCKS))) {
    row.append(...cells.map(block));
  } else {
    row.append(...cells.flatMap((cell, index) => [...(index ? [' | '] : []), ...cell.childNodes]));
  }
  return row;
}

function block(element: Element): HTMLElement {
  const div = document.createElement('div');
  div.append(...element.childNodes);
  return div;
}

/** A copy of `doc` in which spaces that HTML would collapse are non-breaking. */
export function keepSpaces({ doc, schema, tr }: EditorState): Node {
  doc.descendants((block, blockPos) => {
    if (!block.isTextblock) return true;
    if (block.type.spec.code) return false;
    let previous = ' ';
    block.forEach((child, offset) => {
      const text = child.text ?? (child.type.name === 'hardBreak' ? ' ' : '-');
      for (let index = 0; index < text.length; index++) {
        const last = offset + index === block.content.size - 1;
        const collapses = child.isText && text.charAt(index) === ' ' && (previous === ' ' || last);
        previous = collapses ? '\u00a0' : text.charAt(index);
        if (!collapses) continue;
        const pos = blockPos + 1 + offset + index;
        tr.replaceWith(pos, pos + 1, schema.text(previous, child.marks));
      }
    });
    return false;
  });
  return tr.doc;
}
