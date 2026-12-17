import { describe, expect, it } from 'vitest';

import { de } from './translations/de';
import { en } from './translations/en';

describe('built-in translations', () => {
  it('include the planner and editor strings', () => {
    expect(en.planner.allDay).toBe('All day');
    expect(de.planner.noItems).toBe('Nichts geplant');
    expect(en.editor.toolbar).toBe('Formatting');
    expect(de.editor.linkRemove).toBe('Link entfernen');
  });
});
