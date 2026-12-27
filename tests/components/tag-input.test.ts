import { JigTagInputHarness } from '@awdlab/jig-playwright';
import test, { expect } from '../helper/test';

import { expectNoA11yViolations } from '../helper/axe';
import { evalValue, loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

const TEMPLATE = `
  <jig-input-field
    class="page-center"
    style="width: 24rem"
    [label]="'Labels'"
    [labelKind]="'on'"
  >
    <jig-tag-input
      inputId="tags"
      [delimiters]="inputs().delimiters"
      [allowDuplicates]="inputs().allowDuplicates"
      [maxTags]="inputs().maxTags"
      [minTagLength]="inputs().minTagLength"
      [maxTagLength]="inputs().maxTagLength"
      [multiline]="inputs().multiline"
      [suggestions]="inputs().suggestions"
      [suggestionsDebounce]="0"
      [suggestionsMinLength]="inputs().suggestionsMinLength"
      [disabled]="inputs().disabled"
      [readonly]="inputs().readonly"
      [required]="inputs().required"
      (valueChange)="output('valueChange', $event)"
      (rejected)="output('rejected', $event)"
    />
  </jig-input-field>
`;

const BASE_INPUTS = {
  delimiters: ',',
  allowDuplicates: false,
  maxTags: undefined,
  minTagLength: undefined,
  maxTagLength: undefined,
  multiline: false,
  suggestions: undefined,
  suggestionsMinLength: 0,
  disabled: false,
  readonly: false,
  required: false,
};

function load(page: Parameters<typeof loadComponent>[0], inputs: Record<string, unknown> = {}) {
  return loadComponent(
    page,
    { template: TEMPLATE, imports: ['inputField', 'tagInput'] },
    { inputs: { ...BASE_INPUTS, ...inputs } }
  );
}

test('commit pipeline', async ({ page }) => {
  const handle = await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('starts with no tags, reporting empty and never an empty array', async () => {
    await tags.expectTags([]);
    // Empty rather than `[]`, so a signal-forms `required` reacts to it.
    await expect(tags.locator).toHaveClass(/jig-tag-input-empty/);
    expect(await handle.getOutputLog()).toEqual({});
  });

  await test.step('pending text alone counts as not empty, so a label can float', async () => {
    await tags.type('al');
    await expect(tags.locator).not.toHaveClass(/jig-tag-input-empty/);
    await tags.input.clear();
    await expect(tags.locator).toHaveClass(/jig-tag-input-empty/);
  });

  await test.step('blank text is ignored without a rejection', async () => {
    await tags.input.pressSequentially('   ');
    await page.keyboard.press('Enter');
    await tags.expectTags([]);
    expect(await handle.getOutputLog()).toEqual({});
    await tags.input.clear();
  });

  await test.step('Enter commits, trimming first', async () => {
    await tags.type('  alpha  ');
    await page.keyboard.press('Enter');
    await tags.expectTags(['alpha']);
    await expect(tags.locator).not.toHaveClass(/jig-tag-input-empty/);
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['alpha']] });
  });

  await test.step('a delimiter commits and never lands in the value', async () => {
    await tags.input.pressSequentially('beta,');
    await tags.expectTags(['alpha', 'beta']);
    await tags.input.expectValue('');
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['alpha', 'beta']] });
  });

  await test.step('a duplicate is refused and the text stays', async () => {
    await tags.input.pressSequentially('alpha');
    await page.keyboard.press('Enter');
    await tags.expectTags(['alpha', 'beta']);
    await tags.input.expectValue('alpha');
    await tags.expectAnnouncement('alpha is already added');
    expect(await handle.getOutputLogAndClear()).toEqual({
      rejected: [{ text: 'alpha', reason: 'duplicate' }],
    });
  });

  await test.step('the same refusal again is announced again', async () => {
    const before = await tags.liveRegion.textContent();
    await page.keyboard.press('Enter');
    // Same wording, different node value, so the live region re-announces it
    // instead of seeing an unchanged string and staying silent.
    await expect.poll(() => tags.liveRegion.textContent()).not.toBe(before);
    await tags.expectAnnouncement('alpha is already added');
    expect(await handle.getOutputLogAndClear()).toEqual({
      rejected: [{ text: 'alpha', reason: 'duplicate' }],
    });
  });

  await test.step('Backspace stays with the caret while text is pending', async () => {
    await page.keyboard.press('Backspace');
    await tags.expectTags(['alpha', 'beta']);
    await tags.input.expectValue('alph');
  });

  await test.step('Backspace on an empty field removes the last tag', async () => {
    await tags.input.clear();
    await page.keyboard.press('Backspace');
    await tags.expectTags(['alpha']);
    await tags.expectAnnouncement('beta removed');
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['alpha']] });
  });

  await test.step('removing the last tag returns the value to null', async () => {
    await page.keyboard.press('Backspace');
    await tags.expectTags([]);
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [null] });
  });
});

test('constraints', async ({ page }) => {
  const handle = await load(page, { maxTags: 2, minTagLength: 3, maxTagLength: 6 });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('text below minTagLength is refused', async () => {
    await tags.type('ab');
    await page.keyboard.press('Enter');
    await tags.expectTags([]);
    await tags.input.expectValue('ab');
    await tags.expectAnnouncement('Entries must be at least 3 characters');
    expect(await handle.getOutputLogAndClear()).toEqual({
      rejected: [{ text: 'ab', reason: 'tooShort' }],
    });
  });

  await test.step('maxTagLength is not typeable', async () => {
    await tags.input.clear();
    await tags.input.pressSequentially('abcdefghij');
    await tags.input.expectValue('abcdef');
  });

  await test.step('the field turns readonly at maxTags', async () => {
    await page.keyboard.press('Enter');
    await tags.input.pressSequentially('second');
    await page.keyboard.press('Enter');
    await tags.expectTags(['abcdef', 'second']);
    await expect(tags.input.locator).toHaveAttribute('readonly', '');
    await expect(tags.locator).toHaveClass(/jig-tag-input-full/);
  });
});

test('duplicates and required', async ({ page }) => {
  const handle = await load(page, { allowDuplicates: true, required: true });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('required reaches assistive tech as aria-required', async () => {
    await expect(tags.input.locator).toHaveAttribute('aria-required', 'true');
    await handle.setInputs({ required: false });
    await expect(tags.input.locator).not.toHaveAttribute('aria-required', 'true');
  });

  await test.step('allowDuplicates keeps the second copy', async () => {
    await tags.type('alpha,alpha,');
    await tags.expectTags(['alpha', 'alpha']);
    expect(await handle.getOutputLogAndClear()).toEqual({
      valueChange: [['alpha'], ['alpha', 'alpha']],
    });
  });
});

test('delimiter splitting hands back what does not fit', async ({ page, browserName }) => {
  test.skip(
    browserName === 'firefox',
    'Firefox ignores clipboardData on a synthesised ClipboardEvent'
  );
  const handle = await load(page, { maxTags: 2 });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('an unterminated fragment stays pending', async () => {
    await tags.type('one,two');
    await tags.expectTags(['one']);
    await tags.input.expectValue('two');
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['one']] });
  });

  await test.step('splitting stops at maxTags and returns the remainder', async () => {
    // Typing past the limit is impossible — the field turns readonly at maxTags —
    // so the oversized payload arrives as a paste.
    await tags.input.locator.evaluate(input => {
      const data = new DataTransfer();
      data.setData('text', ',three,four');
      input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }));
    });
    await tags.expectTags(['one', 'two']);
    await tags.input.expectValue('three,four');
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['one', 'two']] });
  });
});

test('a single-tag paste is left to the browser', async ({ page, browserName }) => {
  test.skip(
    browserName === 'firefox',
    'Firefox ignores clipboardData on a synthesised ClipboardEvent'
  );
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.input.locator.click();
  await tags.input.locator.evaluate(input => {
    const data = new DataTransfer();
    data.setData('text', 'solo');
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }));
  });

  // Nothing committed and nothing preventDefault-ed — the text is the browser's to insert.
  await tags.expectTags([]);
});

// Firefox drops `clipboardData` from a synthesised ClipboardEvent, so the control
// never sees the payload.
test('paste splitting', async ({ page, browserName }) => {
  test.skip(
    browserName === 'firefox',
    'Firefox ignores clipboardData on a synthesised ClipboardEvent'
  );
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.input.locator.click();
  // Synthesised rather than using the clipboard, which needs a permission grant.
  await tags.input.locator.evaluate(input => {
    const data = new DataTransfer();
    data.setData('text', 'one,two\nthree');
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }));
  });

  await tags.expectTags(['one', 'two']);
  await tags.input.expectValue('three');
});

test('a delimiter inserted without a key event', async ({ page }) => {
  const handle = await load(page, { maxTags: 4 });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  await tags.input.locator.click();

  await test.step('commits the text before it', async () => {
    await page.keyboard.insertText('plum,');
    await tags.expectTags(['plum']);
    await tags.input.expectValue('');
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['plum']] });
  });

  await test.step('keeps an unterminated fragment pending', async () => {
    await page.keyboard.insertText('kiwi,fig');
    await tags.expectTags(['plum', 'kiwi']);
    await tags.input.expectValue('fig');
    await tags.input.clear();
    await handle.getOutputLogAndClear();
  });

  await test.step('leaves refused text in the field without the delimiter', async () => {
    await page.keyboard.insertText('plum,');
    await tags.input.expectValue('plum');
    await tags.expectTags(['plum', 'kiwi']);
    expect(await handle.getOutputLogAndClear()).toEqual({
      rejected: [{ text: 'plum', reason: 'duplicate' }],
    });
    await tags.input.clear();
  });

  await test.step('waits for the end of an IME composition', async () => {
    await tags.input.locator.evaluate((input: HTMLInputElement) => {
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = 'lime,';
      input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    await tags.expectTags(['plum', 'kiwi']);
    await tags.input.expectValue('lime,');
    await tags.input.locator.evaluate(input =>
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    );
    await tags.expectTags(['plum', 'kiwi', 'lime']);
    await tags.input.expectValue('');
  });

  await test.step('hands back what exceeds maxTags', async () => {
    await page.keyboard.insertText('pear,date,nut');
    await tags.expectTags(['plum', 'kiwi', 'lime', 'pear']);
    await tags.input.expectValue('date,nut');
  });
});

test('an overflowing row adds no tab stop of its own', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <button id="before">Before</button>
        <jig-input-field label="Fruits" style="width: 320px">
          <jig-tag-input [value]="inputs().value" />
        </jig-input-field>
      `,
      imports: ['inputField', 'tagInput'],
    },
    { inputs: { value: ['apple', 'banana', 'cherry', 'mango', 'papaya', 'pineapple'] } }
  );
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  await expect.poll(() => tags.field.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);

  await page.locator('#before').focus();
  // Alt+Tab reaches buttons in WebKit, where plain Tab skips them.
  await page.keyboard.press(test.info().project.name === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(tags.getRemoveButtonByIndex(0)).toBeFocused();
});

for (const dir of ['ltr', 'rtl'] as const) {
  test(`clearing a scrolled row drops the start shadow (${dir})`, async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `
          <div dir="${dir}" style="width: 260.5px">
            <jig-input-field><jig-tag-input [value]="inputs().value" /></jig-input-field>
          </div>
        `,
        imports: ['inputField', 'tagInput'],
      },
      { inputs: { value: ['Apples', 'Pears', 'Plums', 'Cherries', 'Strawberries'] } }
    );
    const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

    await tags.field.evaluate((el, rtl) => {
      el.scrollLeft = rtl ? -el.scrollWidth : el.scrollWidth;
    }, dir === 'rtl');
    await expect(tags.field).toHaveClass(/jig-scroll-shadow-scrolled-start/);

    await handle.setInputs({ value: null });
    await tags.expectTags([]);
    await expect(tags.field).not.toHaveClass(/jig-scroll-shadow-scrolled-start/);
  });
}

test('layout modes', async ({ page, browserName }, testInfo) => {
  const handle = await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.type('alpha,beta,gamma,delta,epsilon,zeta,');
  await tags.expectTags(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta']);
  await page.mouse.move(0, 0);

  await test.step('single line scrolls horizontally', async () => {
    await expect(tags.tagList).toHaveClass(/jig-tag-input-single-line/);
    const overflow = await tags.field.evaluate(el => el.scrollWidth > el.clientWidth);
    expect(overflow).toBe(true);
  });

  await test.step('the last commit leaves the row scrolled fully to its end', async () => {
    await expect
      .poll(() =>
        tags.field.evaluate(el => Math.round(el.scrollWidth - el.clientWidth - el.scrollLeft))
      )
      .toBe(0);
  });

  await test.step('dragging the row scrolls it, and holding past the edge keeps it there', async () => {
    const box = (await tags.field.boundingBox())!;
    const y = box.y + box.height / 2;
    const max = await tags.field.evaluate(el => el.scrollWidth - el.clientWidth);

    // The row rests at its end after the last commit, so the pan runs back to the start.
    await page.mouse.move(box.x + 20, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 20, y, { steps: 8 });
    await expect.poll(() => tags.field.evaluate(el => el.scrollLeft)).toBeLessThan(max);

    // Past the edge the browser would autoscroll a text selection back the other way.
    await page.mouse.move(box.x + box.width + 120, y, { steps: 6 });
    await page.waitForTimeout(300);
    if (browserName !== 'webkit') {
      // WebKit pulls a scroll container toward a pointer held outside it whatever the
      // row does about selection, so only the other engines can assert the hold.
      expect(await tags.field.evaluate(el => Math.round(el.scrollLeft))).toBe(0);
    }

    // A pan must not leave a text selection behind. WebKit starts one at a pointerdown
    // inside a `user-select: none` subtree and extends it into the field label outside.
    expect(await page.evaluate(() => getSelection()?.toString() ?? '')).toBe('');

    await page.mouse.up();
    await page.mouse.move(0, 0);

    // Snap to the exact end first — the rounded assert above tolerates a sub-pixel offset
    // that the screenshot sees as shifted text.
    await tags.field.evaluate(el => (el.scrollLeft = el.scrollWidth));
    await expectScreenshot(page, testInfo, 'single-line');
  });

  await test.step('multiline wraps and grows', async () => {
    const before = (await tags.locator.boundingBox())!.height;
    await handle.setInputs({ multiline: true });
    await expect(tags.tagList).toHaveClass(/jig-tag-input-multiline/);

    const after = (await tags.locator.boundingBox())!.height;
    expect(after).toBeGreaterThan(before);
    const overflow = await tags.field.evaluate(el => el.scrollWidth > el.clientWidth);
    expect(overflow).toBe(false);
    await expectScreenshot(page, testInfo, 'multiline');
  });
});

test('roving tag navigation', async ({ page }) => {
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.type('alpha,beta,gamma,');
  await tags.expectTags(['alpha', 'beta', 'gamma']);

  await test.step('ArrowLeft from the caret start enters the row at the last tag', async () => {
    await page.keyboard.press('ArrowLeft');
    await expect(tags.getRemoveButtonByIndex(2)).toBeFocused();
  });

  await test.step('arrows move between tags', async () => {
    await page.keyboard.press('ArrowLeft');
    await expect(tags.getRemoveButtonByIndex(1)).toBeFocused();
  });

  await test.step('Delete removes the focused tag and keeps focus in the row', async () => {
    await page.keyboard.press('Delete');
    await tags.expectTags(['alpha', 'gamma']);
    await expect(tags.getRemoveButtonByIndex(1)).toBeFocused();
  });

  await test.step('Escape returns to the field', async () => {
    await page.keyboard.press('Escape');
    await expect(tags.input.locator).toBeFocused();
  });

  await test.step('clicking a remove button removes that tag', async () => {
    await tags.getRemoveButtonByIndex(0).click();
    await tags.expectTags(['gamma']);
  });
});

test('suggestions', async ({ page }, testInfo) => {
  const handle = await load(page, { suggestions: ['alpha', 'beta', 'gamma'] });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('opens on focus with an empty field', async () => {
    await tags.input.locator.click();
    await tags.dropdown.expectOpened();
    await expect(tags.input.locator).toHaveAttribute('aria-expanded', 'true');
    await expect(tags.input.locator).toHaveAttribute('aria-controls', 'tags_listbox');
    await expectScreenshot(page, testInfo, 'suggestions-open');
    await expectNoA11yViolations(page);
  });

  await test.step('matches the field width', async () => {
    const fieldBox = await page.locator('jig-input-field').boundingBox();
    const popoverBox = await tags.dropdown.popover.boundingBox();
    expect(Math.round(popoverBox!.width)).toBe(Math.round(fieldBox!.width));
  });

  await test.step('filters by the typed text', async () => {
    await tags.input.pressSequentially('bet');
    await expect(tags.dropdown.listBox.item).toHaveCount(1);
  });

  await test.step('picking keeps the list open and drops the added tag', async () => {
    await tags.dropdown.listBox.scroller.clickItemByText('beta');
    await tags.expectTags(['beta']);
    expect(await handle.getOutputLogAndClear()).toEqual({ valueChange: [['beta']] });
    await tags.dropdown.expectOpened();
    await expect(tags.dropdown.listBox.item).toHaveCount(2);
  });

  await test.step('closes when nothing matches', async () => {
    await tags.input.pressSequentially('zzz');
    await tags.dropdown.expectOpened(false);
  });

  await test.step('stays open across a full click, not just the mousedown', async () => {
    await tags.input.clear();
    await tags.input.locator.evaluate(input => input.blur());
    await tags.dropdown.expectOpened(false);

    // A click is mousedown *and* mouseup: an auto-dismissing popover would close
    // again on the second half of the very click that opened it.
    await tags.input.locator.click();
    await tags.dropdown.expectOpened();
  });

  await test.step('Escape dismisses it without giving up focus', async () => {
    await page.keyboard.press('Escape');
    await tags.dropdown.expectOpened(false);
    await expect(tags.input.locator).toBeFocused();
  });

  await test.step('stays dismissed while typing', async () => {
    await tags.input.pressSequentially('des');
    await tags.dropdown.expectOpened(false);
  });

  await test.step('returns once focus leaves and comes back', async () => {
    await tags.input.clear();
    await tags.input.locator.evaluate(input => input.blur());
    await tags.dropdown.expectOpened(false);

    await tags.input.locator.click();
    await tags.dropdown.expectOpened();
  });
});

test('suggestionsMinLength', async ({ page }) => {
  const handle = await load(page, {
    suggestions: ['alpha', 'alberta', 'beta'],
    suggestionsMinLength: 2,
  });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await test.step('stays closed on focus and below the minimum', async () => {
    await tags.type('a');
    await tags.input.expectValue('a');
    await expect(tags.input.locator).toHaveAttribute('aria-expanded', 'false');
    await tags.dropdown.expectOpened(false);
  });

  await test.step('surrounding blanks do not count', async () => {
    await tags.input.pressSequentially(' ');
    await tags.input.expectValue('a ');
    await tags.dropdown.expectOpened(false);
    await page.keyboard.press('Backspace');
  });

  await test.step('opens at the minimum, still narrowed by the text', async () => {
    await tags.input.pressSequentially('l');
    await tags.dropdown.expectOpened();
    await expect(tags.dropdown.listBox.item).toHaveCount(2);
  });

  await test.step('closing below the minimum drops the highlight', async () => {
    await page.keyboard.press('ArrowDown');
    await expect(tags.input.locator).toHaveAttribute('aria-activedescendant', /.+/);
    await page.keyboard.press('Backspace');
    await tags.dropdown.expectOpened(false);
    await page.keyboard.press('Enter');
    await tags.expectTags(['a']);
  });

  await test.step('closes once a tag has been picked', async () => {
    await tags.input.pressSequentially('al');
    await tags.dropdown.listBox.scroller.clickItemByText('alberta');
    await tags.expectTags(['a', 'alberta']);
    await tags.dropdown.expectOpened(false);
  });

  await test.step('a callback is not asked below the minimum', async () => {
    await handle.setInputs({
      suggestions: evalValue(`text => {
        window.__suggestionCalls = [...(window.__suggestionCalls ?? []), text];
        return ['beta'];
      }`),
    });
    await tags.input.pressSequentially('b');
    await tags.input.pressSequentially('e');
    await tags.dropdown.expectOpened();
    expect(await page.evaluate(() => (window as any).__suggestionCalls)).toEqual(['be']);
  });
});

test('a picked suggestion does not linger as the highlight', async ({ page }) => {
  await load(page, { suggestions: ['alpha', 'beta', 'gamma'] });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.input.locator.click();
  await tags.dropdown.expectOpened();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await tags.expectTags(['alpha']);

  // The list never takes focus here, so nothing else drops the highlight when its
  // item leaves the suggestions — and a lingering one would swallow the next Enter.
  await expect(tags.input.locator).not.toHaveAttribute('aria-activedescendant', /.+/);

  await tags.input.pressSequentially('custom');
  await page.keyboard.press('Enter');
  await tags.expectTags(['alpha', 'custom']);
});

test('no suggestions means no dropdown at all', async ({ page }) => {
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.input.locator.click();
  await expect(tags.dropdown.locator).toHaveCount(0);
});

test('suggestion callback', async ({ page }) => {
  const handle = await load(page, {
    // Records what it was called with, and narrows the pool itself the way a
    // real remote lookup would.
    suggestions: evalValue(`(text, tags) => {
      window.__suggestionCalls = [...(window.__suggestionCalls ?? []), [text, [...tags]]];
      return new Promise(resolve =>
        setTimeout(
          () => resolve(['alpha', 'alberta', 'beta'].filter(o => o.startsWith(text))),
          10
        )
      );
    }`),
  });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  const calls = () => page.evaluate(() => (window as any).__suggestionCalls ?? []);

  await test.step('is asked with the typed text and resolves asynchronously', async () => {
    await tags.type('al');
    await expect(tags.dropdown.listBox.item).toHaveCount(2);
    await expect.poll(async () => (await calls()).at(-1)).toEqual(['al', []]);
  });

  await test.step('is re-asked with the tags already added', async () => {
    await tags.dropdown.listBox.scroller.clickItemByText('alpha');
    await tags.expectTags(['alpha']);
    await tags.input.pressSequentially('al');
    await expect.poll(async () => (await calls()).at(-1)).toEqual(['al', ['alpha']]);
  });

  await test.step('a callback result is not narrowed again, only stripped of current tags', async () => {
    // 'alpha' and 'alberta' both start with 'al'; the added one drops out.
    await expect(tags.dropdown.listBox.item).toHaveCount(1);
  });

  await test.step('an item may show a label and commit a different value', async () => {
    await handle.setInputs({
      suggestions: evalValue(`[{ label: 'Alpha Team', value: 'alpha-team' }]`),
    });
    await tags.input.clear();
    await tags.dropdown.listBox.scroller.clickItemByText('Alpha Team');
    await tags.expectTags(['alpha', 'alpha-team']);
  });
});

test('a slow suggestion callback does not report an empty list while it loads', async ({
  page,
}) => {
  await load(page, {
    suggestions: evalValue(`text => {
      window.__statuses ??= [];
      if (!window.__observer) {
        window.__observer = new MutationObserver(() =>
          window.__statuses.push(
            [...document.querySelectorAll('jig-list-box [role="status"]')].map(el => el.textContent).join('')
          )
        );
        window.__observer.observe(document.body, { childList: true, subtree: true });
      }
      return new Promise(resolve =>
        setTimeout(() => resolve(['leek', 'lemon'].filter(o => o.startsWith(text))), 400)
      );
    }`),
  });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.type('le');
  await expect(tags.dropdown.listBox.item).toHaveCount(2);
  const statuses: string[] = await page.evaluate(() => (window as any).__statuses);
  expect(statuses.filter(Boolean)).toEqual([]);
});

// The `tagCount` / `tagLength` validators, driven through a signal form. The
// bounds are read when the form is built, so each case loads its own component.
test('signal-forms validators', async ({ page }) => {
  async function loadForm(inputs: Record<string, unknown>) {
    await loadComponent(
      page,
      {
        template: `<tag-form
          [countMin]="inputs().countMin"
          [countMax]="inputs().countMax"
          [lengthMin]="inputs().lengthMin"
          [lengthMax]="inputs().lengthMax"
        />`,
        imports: ['tagForm'],
      },
      { inputs: { countMin: 2, countMax: 3, lengthMin: 2, lengthMax: 5, ...inputs } }
    );
    return new JigTagInputHarness(page.locator('jig-tag-input'));
  }

  await test.step('an empty value reports required, not the tag rules', async () => {
    await loadForm({});
    await expect(page.locator('jig-hint')).toContainText('Add at least one entry');
    await expect(page.locator('jig-hint')).not.toContainText('Add between');
  });

  await test.step('below the minimum count reports tagCount with the bounds', async () => {
    const tags = await loadForm({});
    await tags.type('alpha,');
    await expect(page.locator('jig-hint')).toContainText('Add between 2 and 3 entries');
  });

  await test.step('a satisfying value clears every message', async () => {
    const tags = await loadForm({});
    await tags.type('alpha,beta,');
    await expect(page.locator('jig-hint')).toHaveText('');
  });

  await test.step('above the maximum count reports tagCount again', async () => {
    const tags = await loadForm({});
    await tags.type('alpha,beta,gamma,delta,');
    await expect(page.locator('jig-hint')).toContainText('Add between 2 and 3 entries');
  });

  await test.step('a tag outside the length bounds reports tagLength', async () => {
    // No control-side length rules here, so the value reaches the validator.
    const tags = await loadForm({ countMin: undefined, countMax: undefined });
    await tags.type('a,beta,');
    await expect(page.locator('jig-hint')).toContainText('Each entry must be 2 to 5 characters');
  });

  await test.step('an unbounded end is left unchecked', async () => {
    const tags = await loadForm({
      countMin: undefined,
      countMax: undefined,
      lengthMin: undefined,
    });
    await tags.type('a,');
    await expect(page.locator('jig-hint')).toHaveText('');
  });
});

test('states and accessibility', async ({ page }, testInfo) => {
  const handle = await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.type('alpha,beta,');
  await page.mouse.move(0, 0);

  await test.step('exposes the combobox contract', async () => {
    await expect(tags.input.locator).toHaveAttribute('role', 'combobox');
    await expect(tags.input.locator).toHaveAttribute('aria-autocomplete', 'list');
    await expect(tags.input.locator).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(tags.liveRegion).toHaveAttribute('aria-live', 'polite');
    await expect(tags.tagList).toHaveAttribute('role', 'list');
    await expect(tags.getRemoveButtonByIndex(0)).toHaveAttribute('aria-label', 'Remove alpha');
    await expectNoA11yViolations(page);
    await expectScreenshot(page, testInfo, 'default');
  });

  await test.step('readonly hides the remove buttons', async () => {
    await handle.setInputs({ readonly: true });
    await expect(tags.getRemoveButtonByIndex(0)).toHaveCount(0);
    await expectScreenshot(page, testInfo, 'readonly');
  });

  await test.step('disabled hides them too', async () => {
    await handle.setInputs({ readonly: false, disabled: true });
    await expect(tags.getRemoveButtonByIndex(0)).toHaveCount(0);
    await expectScreenshot(page, testInfo, 'disabled');
  });
});

test('accessibility (axe)', async ({ page }) => {
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  await tags.type('alpha,beta,');
  await tags.expectTags(['alpha', 'beta']);
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await load(page);
  await expectScreenshot(page, testInfo);
});

test('rtl keyboard: the caret reaches the tags along the inline axis', async ({ page }) => {
  await useRtl(page);
  await load(page);
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));

  await tags.type('alpha,beta,gamma,');
  await tags.expectTags(['alpha', 'beta', 'gamma']);

  // The tags precede the caret on the inline axis, so RTL reaches them with ArrowRight.
  await page.keyboard.press('ArrowRight');
  await expect(tags.getRemoveButtonByIndex(2)).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await expect(tags.getRemoveButtonByIndex(1)).toBeFocused();

  await page.keyboard.press('ArrowLeft');
  await expect(tags.getRemoveButtonByIndex(2)).toBeFocused();
});

test('dropdownOptions position the suggestions', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <div style="padding-top: 300px">
        <jig-input-field label="Letters" style="width: 320px">
          <jig-tag-input [suggestions]="['Alpha', 'Bravo']" [dropdownOptions]="{ placement: 'top' }" />
        </jig-input-field>
      </div>`,
    imports: ['tagInput', 'inputField'],
  });
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  await tags.input.fill('Al');
  await expect(tags.dropdown.listBox.item).toHaveText(['Alpha']);

  await tags.dropdown.expectOpened();
  const field = (await tags.locator.boundingBox())!;
  // Polled, because the list is placed after it shows.
  await expect
    .poll(async () => {
      const list = (await tags.dropdown.content.boundingBox())!;
      return list.y + list.height;
    })
    .toBeLessThanOrEqual(field.y);
});

test('placeholder shows, trim=false keeps the spaces around a tag', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-input-field label="Tags">
          <jig-tag-input placeholder="Add a tag" [trim]="inputs().trim" (valueChange)="output('value', $event)" />
        </jig-input-field>`,
      imports: ['tagInput', 'inputField'],
    },
    { inputs: { trim: true } }
  );
  const tags = new JigTagInputHarness(page.locator('jig-tag-input'));
  await expect(tags.input.locator).toHaveAttribute('placeholder', 'Add a tag');
  await tags.input.fill(' one ');
  await tags.input.press('Enter');
  await handle.setInputs({ trim: false });
  await tags.input.fill(' two ');
  await tags.input.press('Enter');
  await expect
    .poll(async () => (await handle.getOutputLog())['value']?.at(-1))
    .toEqual(['one', ' two ']);
});
