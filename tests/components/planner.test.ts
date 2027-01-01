import test, { expect, type CDPSession, type Locator, type Page } from '../helper/test';
import { JigPlannerHarness, JigPlannerHeaderHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { useRtl } from '../helper/direction';
import { evalValue, expectOutput, loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';

const ITEMS = `(() => {
  const z = s => Temporal.ZonedDateTime.from(s + '[UTC]');
  const d = s => Temporal.PlainDate.from(s);
  return [
    { id: 'standup', type: 'event', calendarId: 'work', title: 'Standup', start: z('2026-12-14T09:00'), end: z('2026-12-14T09:15') },
    { id: 'review', type: 'event', calendarId: 'work', title: 'Design review', location: 'Room 4', start: z('2026-12-14T10:00'), end: z('2026-12-14T11:30') },
    { id: 'dentist', type: 'event', calendarId: 'family', title: 'Dentist', start: z('2026-12-14T10:30'), end: z('2026-12-14T11:15') },
    { id: 'planning', type: 'event', calendarId: 'work', title: 'Planning', start: z('2026-12-15T13:00'), end: z('2026-12-15T15:00') },
    { id: 'report', type: 'task', calendarId: 'me', title: 'Submit report', due: z('2026-12-15T17:00') },
    { id: 'trip', type: 'event', calendarId: 'family', title: 'Ski trip', start: d('2026-12-17'), end: d('2026-12-20') },
    { id: 'presents', type: 'task', calendarId: 'me', title: 'Buy presents', due: d('2026-12-16'), done: true },
    { id: 'workshop', type: 'event', calendarId: 'work', title: 'Workshop', start: z('2026-12-16T14:00'), end: z('2026-12-16T16:30') },
    { id: 'spec', type: 'task', calendarId: 'work', title: 'Write spec', start: z('2026-12-18T09:00'), due: z('2026-12-18T12:00') },
    { id: 'release', type: 'event', calendarId: 'work', title: 'Release', start: d('2026-12-15') },
    { id: 'rent', type: 'task', calendarId: 'me', title: 'Pay rent', due: d('2026-12-15') },
    { id: 'retro', type: 'event', calendarId: 'work', title: 'Retro', start: z('2026-12-17T11:00'), end: z('2026-12-17T12:00') },
    { id: 'offsite', type: 'event', calendarId: 'work', title: 'Offsite', start: d('2026-12-01'), end: d('2026-12-03') },
  ];
})()`;

const CALENDARS = [
  { id: 'work', name: 'Work', color: 'primary' },
  { id: 'family', name: 'Family', color: '#e8590c' },
  { id: 'me', name: 'Personal', color: 'success' },
];

const OUTPUTS = [
  `(itemMoved)="output('moved', inputs().json($event))"`,
  `(itemResized)="output('resized', inputs().json($event))"`,
  `(rangeSelected)="output('range', inputs().json($event))"`,
  `(slotClicked)="output('slot', inputs().json($event))"`,
  `(itemClicked)="output('click', $event.item.id)"`,
  `(dayClicked)="output('day', $event.date.toString())"`,
  `(itemActionTriggered)="output('action', $event.item.id + ' ' + $event.action)"`,
  `(viewChange)="output('view', $event)"`,
  `(dateChange)="output('date', $event?.toString())"`,
].join(' ');

test.use({ fakeClock: true });

/** Loads a header and a planner on 2026-12-15 11:20 UTC; outputs are logged as JSON with ids for items. */
async function load(
  page: Page,
  inputs: Record<string, unknown> = {},
  { attrs = '', content = '', search }: { attrs?: string; content?: string; search?: string } = {}
) {
  await page.clock.setFixedTime(new Date('2026-12-15T11:20:00Z'));
  const bindings = Object.keys(inputs)
    .map(key => `[${key}]="inputs().${key}"`)
    .join(' ');
  const handle = await loadComponent(
    page,
    {
      template: `@if (inputs().json) {
        <div style="height: 720px; width: 1100px; display: flex; flex-direction: column; gap: 8px">
          <jig-planner-header [planner]="planner" />
          <jig-planner #planner style="flex: 1; min-height: 0" timeZone="UTC" locale="en-US"
            [items]="inputs().items" [calendars]="inputs().calendars" [date]="inputs().date"
            ${bindings} ${attrs} ${OUTPUTS}>${content}</jig-planner>
        </div>
      }`,
      imports: ['planner', 'plannerDecoration', 'plannerHeader', 'plannerItemType'],
    },
    {
      inputs: {
        items: evalValue(ITEMS),
        calendars: CALENDARS,
        date: evalValue("Temporal.PlainDate.from('2026-12-15')"),
        ...inputs,
        // Item and Temporal values become plain JSON: ids for items, ISO strings for dates.
        json: evalValue(
          'v => JSON.parse(JSON.stringify(v, (k, x) => (k === "item" && x && x.id ? x.id : x)))'
        ),
      },
    },
    { search }
  );
  return {
    handle,
    planner: new JigPlannerHarness(page.locator('jig-planner')),
    header: new JigPlannerHeaderHarness(page.locator('jig-planner-header')),
  };
}

test.describe('views', () => {
  test('week', async ({ page }, testInfo) => {
    const { planner, header } = await load(page);
    await planner.expectView('week');
    await header.expectTitle('Dec 14 – 20, 2026');
    await expect(planner.dayHeaders).toHaveCount(7);
    await expect(planner.nowLine).toBeVisible();
    await expect(planner.item('trip')).toHaveAttribute('data-placement', 'all-day');
    await expect(planner.item('report')).toHaveAttribute('data-placement', 'point');
    await expect(planner.item('presents')).toHaveAttribute('data-done', '');
    await expectScreenshot(page, testInfo);
  });

  test('lays overlapping events side by side', async ({ page }) => {
    const { planner } = await load(page);
    const review = await planner.item('review').boundingBox();
    const dentist = await planner.item('dentist').boundingBox();
    expect(review && dentist).toBeTruthy();
    expect(review!.x + review!.width).toBeLessThanOrEqual(dentist!.x + 1);
  });

  test('day with calendar columns', async ({ page }, testInfo) => {
    const { planner } = await load(page, { view: 'day', layout: 'columns' });
    await planner.expectView('day');
    await expect(page.locator('.jig-planner-calendar-header')).toHaveText([
      'Work',
      'Family',
      'Personal',
    ]);
    await expect(planner.getColumnByIndex(0)).toHaveAttribute('data-calendar', 'work');
    await expectScreenshot(page, testInfo);
  });

  test('month', async ({ page }, testInfo) => {
    const { planner, header } = await load(page, { view: 'month', maxMonthItems: 3 });
    await header.expectTitle('December 2026');
    await expect(planner.item('trip')).toHaveCount(1);
    await expect(planner.item('workshop')).toHaveAttribute('data-placement', 'chip');
    await planner.openMore();
    await expect(planner.moreItems.first()).toBeVisible();
    await expectScreenshot(page, testInfo);
  });

  test('year drills down to a day', async ({ page }, testInfo) => {
    const { handle, planner } = await load(page, { view: 'year' });
    await expectScreenshot(page, testInfo);
    await planner.day('2026-03-04').click();
    await expectOutput(handle, 'day', ['2026-03-04']);
    await planner.expectView('day');
  });

  test('agenda lists days with items', async ({ page }, testInfo) => {
    const { handle, planner, header } = await load(page, { view: 'agenda', agendaDays: 7 });
    await header.expectTitle('Dec 15 – 21, 2026');
    await expect(planner.agendaDays).toHaveCount(5);
    await expect(planner.getAgendaDayByIndex(0).locator('[data-item-id]')).toHaveCount(4);
    await expect(planner.item('trip')).toHaveCount(3);
    await expect(planner.item('planning')).toHaveAttribute('data-placement', 'agenda');
    await expectScreenshot(page, testInfo);
    await planner.day('2026-12-16').click();
    await expectOutput(handle, 'day', ['2026-12-16']);
    await planner.expectView('day');
  });

  test('agenda moves between items with the arrow keys', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'agenda', agendaDays: 7 });
    await planner.item('release').focus();
    await page.keyboard.press('ArrowDown');
    await expect(planner.item('rent')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(planner.item('report')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(planner.item('planning')).toBeFocused();
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'click', ['planning']);
    await expectOutput(handle, 'moved', undefined);
  });

  test('agenda shows an empty state', async ({ page }) => {
    const { planner } = await load(page, { view: 'agenda', items: [] });
    await expect(planner.agendaDays).toHaveCount(0);
    await expect(planner.locator).toContainText('Nothing planned');
  });

  test('hides days and hours', async ({ page }) => {
    const { planner } = await load(page, {
      hiddenDays: ['saturday', 'sunday'],
      dayStart: '08:00',
      dayEnd: '18:00',
    });
    await expect(planner.dayHeaders).toHaveCount(5);
    await expect(planner.slot(0, 7 * 60)).toHaveCount(0);
    await expect(planner.slot(0, 8 * 60)).toHaveCount(1);
  });

  test('hidden calendars keep their items out', async ({ page }) => {
    const { planner } = await load(page, {
      calendars: [
        { id: 'work', name: 'Work' },
        { id: 'family', name: 'Family', visible: false },
        { id: 'me', name: 'Personal' },
      ],
    });
    await expect(planner.item('dentist')).toHaveCount(0);
    await expect(planner.item('trip')).toHaveCount(0);
    await expect(planner.item('review')).toHaveCount(1);
  });
});

test.describe('layout', () => {
  /** `count` all-day items on 2026-12-15. */
  const many = (count: number, extra = '') =>
    evalValue(`Array.from({ length: ${count} }, (_, i) => ({ id: 'x' + i, type: 'event', calendarId: 'work',
      title: 'Item ' + i, start: Temporal.PlainDate.from('2026-12-15') }))${extra}`);
  const height = async (locator: Locator) => (await locator.boundingBox())!.height;

  test('the "+N more" list scrolls and stays inside a narrow screen', async ({ page }) => {
    const { planner } = await load(page, {
      view: 'month',
      maxMonthItems: 2,
      items: many(26, `.map(x => ({ ...x, title: x.title + ' long title'.repeat(12) }))`),
    });
    await page.setViewportSize({ width: 412, height: 800 });
    await planner.openMore();
    const row = await planner.moreItems.first().evaluate(el => [el.scrollHeight, el.clientHeight]);
    expect(row[0]).toBeLessThanOrEqual(row[1]!);
    const list = page.locator('.jig-planner-more-list');
    expect((await list.boundingBox())!.width).toBeLessThanOrEqual(412 - 32);
    expect(await list.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  });

  test('a wide hour label widens the gutter of the head and the body alike', async ({ page }) => {
    const { planner } = await load(page);
    await page.addStyleTag({ content: '.jig-planner-time-label { font-size: 40px !important; }' });
    const label = page.locator('.jig-planner-time-gutter .jig-planner-time-label').nth(11);
    const gutter = (await page.locator('.jig-planner-time-gutter').boundingBox())!;
    expect(gutter.width).toBeGreaterThan(64);
    expect((await label.boundingBox())!.x).toBeGreaterThanOrEqual(gutter.x);
    const column = (await planner.getColumnByIndex(0).boundingBox())!;
    const cell = (await planner.day('2026-12-14').boundingBox())!;
    expect(Math.abs(column.x - cell.x)).toBeLessThan(0.5);
    expect(Math.abs(column.width - cell.width)).toBeLessThan(0.5);
  });

  test('blocks sideways panning only while nothing scrolls sideways', async ({ page }) => {
    const { planner } = await load(page);
    const grid = planner.locator.locator('.jig-planner-time-grid');
    await expect(grid).toHaveCSS('touch-action', 'pan-y pinch-zoom');
    await planner.locator.evaluate(el => (el.style.width = '400px'));
    await expect(grid).toHaveCSS('touch-action', 'auto');
  });

  test('keeps the title of a long timed event in view', async ({ page }) => {
    const { planner } = await load(page, {
      items: evalValue(`[{ id: 'camp', type: 'event', calendarId: 'work', title: 'Camp',
        start: Temporal.ZonedDateTime.from('2026-12-14T09:00[UTC]'),
        end: Temporal.ZonedDateTime.from('2026-12-17T16:00[UTC]') }]`),
    });
    const head = (await page.locator('[data-time-head]').boundingBox())!;
    const title = planner.item('camp').nth(1).getByText('Camp');
    await expect
      .poll(async () => (await title.boundingBox())!.y - head.y - head.height)
      .toBeGreaterThanOrEqual(0);
    await expect(title).toBeInViewport();
  });

  test('a swipeable month fills the planner', async ({ page }) => {
    const { planner } = await load(page, { view: 'month', swipe: 'full' });
    expect(await height(planner.shownMonth)).toBeCloseTo(await height(planner.locator), 0);
  });

  test('a month shows more items when its weeks grow and on paper', async ({
    page,
    browserName,
  }) => {
    const { planner } = await load(page, { view: 'month', items: many(9) });
    await expect(planner.moreButtons).toHaveCount(1);
    // The planner notices a new height only once the browser has reported the first one.
    await planner.locator.evaluate(
      el =>
        new Promise<void>(resolve => {
          const observer = new ResizeObserver(() => {
            observer.disconnect();
            resolve();
          });
          observer.observe(el);
        })
    );
    const shown = await planner.items.count();
    await planner.locator.evaluate(el => (el.style.minHeight = '900px'));
    await expect.poll(() => planner.items.count()).toBeGreaterThan(shown);
    await planner.locator.evaluate(el => (el.style.minHeight = '0'));
    await planner.expectItemCount(shown);
    test.skip(browserName !== 'chromium', 'page.pdf() is Chromium only');
    await page.addStyleTag({
      content: '@media print { jig-planner { min-height: 1400px !important; } }',
    });
    await page.evaluate(() => {
      matchMedia('print').addEventListener('change', event => {
        if (event.matches) {
          document.body.dataset['printed'] = String(
            document.querySelectorAll('.jig-planner-month-week [data-item-id]').length
          );
        }
      });
    });
    await page.pdf();
    await expect(page.locator('body')).toHaveAttribute('data-printed', '9');
  });

  test('a short event over midnight is a chip on its start day', async ({ page }) => {
    const { planner } = await load(page, {
      view: 'month',
      items: evalValue(`[{ id: 'late', type: 'event', calendarId: 'work', title: 'Late show',
        start: Temporal.ZonedDateTime.from('2026-12-15T23:00[UTC]'),
        end: Temporal.ZonedDateTime.from('2026-12-16T01:00[UTC]') }]`),
    });
    const late = planner.item('late');
    await expect(late).toHaveAttribute('data-placement', 'chip');
    await expect(late).toContainText('11:00 PM');
    const day = (await planner.day('2026-12-15').boundingBox())!;
    expect((await late.boundingBox())!.width).toBeLessThanOrEqual(day.width);
  });

  test('doneLast lists done items after the open ones', async ({ page }) => {
    const { handle, planner } = await load(page, {
      view: 'agenda',
      doneLast: false,
      items: evalValue(`['a', 'b'].map(id => ({ id, type: 'task', calendarId: 'me', title: id,
        due: Temporal.PlainDate.from('2026-12-15'), done: id === 'a' }))`),
    });
    const ids = () => planner.items.evaluateAll(els => els.map(el => el.dataset['itemId']));
    expect(await ids()).toEqual(['a', 'b']);
    await handle.setInputs({ doneLast: true });
    await expect.poll(ids).toEqual(['b', 'a']);
  });
});

test.describe('all-day limit', () => {
  const FULL = `Array.from({ length: 6 }, (_, i) => ({ id: 'x' + i, type: 'event', calendarId: 'work',
    title: 'Item ' + i, start: Temporal.PlainDate.from('2026-12-15') })).concat({ id: 'other', type: 'event',
    calendarId: 'work', title: 'Other', start: Temporal.PlainDate.from('2026-12-17') })`;

  test('shows "+N more" with the rest of the day', async ({ page }) => {
    const { handle, planner } = await load(page, {
      items: evalValue(FULL),
      maxAllDayItems: 3,
    });
    await planner.expectItemCount(3);
    await expect(planner.moreButtons).toHaveText('+4 more');
    await planner.openMore();
    await expect(planner.moreItems).toHaveCount(6);
    await planner.moreItems.last().click();
    await expectOutput(handle, 'click', ['x5']);
    await handle.setInputs({ maxAllDayItems: Infinity });
    await planner.expectItemCount(7);
  });

  test('keeps an item visible that is moved into a full day', async ({ page }) => {
    const { handle, planner } = await load(page, { items: evalValue(FULL) });
    await planner.item('other').focus();
    await page.keyboard.press('Shift+ArrowLeft');
    await page.keyboard.press('Shift+ArrowLeft');
    await expect(planner.ghosts).toBeVisible();
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'moved', [
      {
        item: 'other',
        span: { allDay: true, start: '2026-12-15', end: '2026-12-16' },
        calendarId: 'work',
      },
    ]);
    await handle.setInputs({
      items: evalValue(
        `${FULL}.map(x => ({ ...x, start: Temporal.PlainDate.from('2026-12-15') }))`
      ),
    });
    await expect(planner.item('other')).toBeFocused();
    await expect(planner.moreButtons).toHaveText('+5 more');
  });

  test('edits a hidden item from the list and takes a drop', async ({ page }) => {
    const { handle, planner } = await load(page, { items: evalValue(FULL) });
    await planner.openMore();
    await expect(planner.moreDialog).toBeFocused();
    await planner.moreItems.last().focus();
    await page.keyboard.press('Shift+ArrowRight');
    await expect(planner.moreItems.first()).toBeHidden();
    await expect(planner.item('x5')).toBeFocused();
    await page.keyboard.press('Escape');
    await planner.dragItem('other', planner.moreButtons);
    await expectOutput(handle, 'moved', [
      {
        item: 'other',
        span: { allDay: true, start: '2026-12-15', end: '2026-12-16' },
        calendarId: 'work',
      },
    ]);
  });
});

test.describe('header', () => {
  test('navigates and switches views', async ({ page }) => {
    const { handle, header, planner } = await load(page);
    await header.next.click();
    await header.expectTitle('Dec 21 – 27, 2026');
    await header.previous.click();
    await header.previous.click();
    await header.expectTitle('Dec 7 – 13, 2026');
    await header.today.click();
    await header.expectTitle('Dec 14 – 20, 2026');
    await header.selectViewByIndex(2);
    await planner.expectView('month');
    await expectOutput(handle, 'view', ['month']);
  });
});

test.describe('editing', () => {
  test('moves an item by dragging', async ({ page }) => {
    const { handle, planner } = await load(page);
    // Grabbed at its centre (1 h in) and dropped on the 14:00 slot's centre, so it starts at 13:15.
    await planner.dragItem('planning', planner.slot(2, 14 * 60));
    await expectOutput(handle, 'moved', [
      {
        item: 'planning',
        span: {
          allDay: false,
          start: '2026-12-16T13:15:00+00:00[UTC]',
          end: '2026-12-16T15:15:00+00:00[UTC]',
        },
        calendarId: 'work',
      },
    ]);
    // The planner never changes items: the preview lingers, then the item is back in place.
    await expect(planner.ghosts).toHaveCount(0, { timeout: 3000 });
    await expect(planner.item('planning')).toHaveAttribute('data-placement', 'timed');
  });

  test('previews a move to another calendar in its column', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'day', layout: 'columns' });
    await planner.dragItem('planning', planner.slot(1, 14 * 60));
    await expectOutput(handle, 'moved', [
      {
        item: 'planning',
        span: {
          allDay: false,
          start: '2026-12-15T13:15:00+00:00[UTC]',
          end: '2026-12-15T15:15:00+00:00[UTC]',
        },
        calendarId: 'family',
      },
    ]);
    await expect(planner.getColumnByIndex(1).locator('[data-ghost]')).toHaveCount(1);
    await expect(planner.getColumnByIndex(0).locator('[data-ghost]')).toHaveCount(0);
  });

  test('resizes an item', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.resizeItem('spec', planner.slot(4, 13 * 60));
    await expectOutput(handle, 'resized', [
      {
        item: 'spec',
        span: {
          allDay: false,
          start: '2026-12-18T09:00:00+00:00[UTC]',
          end: '2026-12-18T13:15:00+00:00[UTC]',
        },
      },
    ]);
  });

  test('selects a range', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.selectRange(planner.slot(5, 10 * 60), planner.slot(5, 11 * 60));
    await expectOutput(handle, 'range', [
      { start: '2026-12-19T10:00:00+00:00[UTC]', end: '2026-12-19T11:30:00+00:00[UTC]' },
    ]);
  });

  test('selects a timed range across days', async ({ page }) => {
    const { handle, planner } = await load(page);
    const from = (await planner.slot(5, 10 * 60).boundingBox())!;
    const to = (await planner.slot(6, 11 * 60 + 30).boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height * 0.25);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height * 0.75, { steps: 8 });
    await expect(planner.selection).toHaveCount(2);
    await page.mouse.up();
    await expectOutput(handle, 'range', [
      { start: '2026-12-19T10:00:00+00:00[UTC]', end: '2026-12-20T12:00:00+00:00[UTC]' },
    ]);
  });

  test('selects a timed range backwards across days', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.selectRange(planner.slot(6, 10 * 60), planner.slot(5, 11 * 60));
    await expectOutput(handle, 'range', [
      { start: '2026-12-19T11:15:00+00:00[UTC]', end: '2026-12-20T10:15:00+00:00[UTC]' },
    ]);
  });

  test('moves a timed item to the all-day row', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.dragItem('retro', planner.day('2026-12-19'));
    await expectOutput(handle, 'moved', [
      {
        item: 'retro',
        span: { allDay: true, start: '2026-12-19', end: '2026-12-20' },
        calendarId: 'work',
      },
    ]);
  });

  test('moves an item in the month view', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'month' });
    await planner.dragItem('offsite', planner.day('2026-12-08'));
    await expectOutput(handle, 'moved', [
      {
        item: 'offsite',
        span: { allDay: true, start: '2026-12-08', end: '2026-12-10' },
        calendarId: 'work',
      },
    ]);
  });

  test('clicks items and slots', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.item('standup').click();
    await expectOutput(handle, 'click', ['standup']);
    await planner.slot(6, 9 * 60).click();
    await expectOutput(handle, 'slot', [
      { start: '2026-12-20T09:00:00+00:00[UTC]', end: '2026-12-20T09:30:00+00:00[UTC]' },
    ]);
  });

  test('toggles a task', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.item('rent').locator('[role=checkbox]').click();
    await expectOutput(handle, 'action', ['rent toggle']);
    expect((await handle.getOutputLog())['click']).toBeUndefined();
  });

  test('readonly reports clicks only', async ({ page }) => {
    const { handle, planner } = await load(page, {}, { attrs: 'readonly' });
    await planner.dragItem('planning', planner.slot(2, 14 * 60));
    await planner.item('standup').click();
    await expectOutput(handle, 'click', ['standup']);
    expect((await handle.getOutputLog())['moved']).toBeUndefined();
    await expect(planner.item('planning').locator('[data-edge]')).toHaveCount(0);
  });

  test('readonly selects no range', async ({ page }) => {
    const { handle, planner } = await load(page, {}, { attrs: 'readonly' });
    await planner.selectRange(planner.slot(5, 10 * 60), planner.slot(5, 11 * 60));
    await expect(planner.selection).toHaveCount(0);
    expect((await handle.getOutputLog())['range']).toBeUndefined();
  });

  test('shows a multi-day timed item in the grid and keeps its duration', async ({ page }) => {
    const items = evalValue(`[{ id: 'conf', type: 'event', calendarId: 'work', title: 'Conference',
      start: Temporal.ZonedDateTime.from('2026-12-15T09:00[UTC]'), end: Temporal.ZonedDateTime.from('2026-12-17T17:00[UTC]') }]`);
    const { handle, planner } = await load(page, { items });
    await expect(planner.item('conf')).toHaveCount(3);
    await expect(planner.item('conf').last()).toHaveAttribute('data-placement', 'timed');
    await expect(planner.allDayBody.locator('[data-item-id]')).toHaveCount(0);
    await planner.item('conf').first().focus();
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'moved', [
      {
        item: 'conf',
        span: {
          allDay: false,
          start: '2026-12-16T09:00:00+00:00[UTC]',
          end: '2026-12-18T17:00:00+00:00[UTC]',
        },
        calendarId: 'work',
      },
    ]);
  });

  test('guards reject edits', async ({ page }) => {
    const { handle, planner } = await load(page, {
      features: evalValue(
        "[{ id: 'ro', guardEdit: e => (e.item && e.item.calendarId === 'family') || e.calendarId === 'family' ? null : e }]"
      ),
      layout: 'columns',
      view: 'day',
      date: evalValue("Temporal.PlainDate.from('2026-12-14')"),
    });
    await planner.dragItem('dentist', planner.slot(0, 14 * 60));
    await planner.dragItem('standup', planner.getColumnByIndex(1).locator('[data-slot="840"]'));
    await planner.item('review').click();
    await expectOutput(handle, 'click', ['review']);
    expect((await handle.getOutputLog())['moved']).toBeUndefined();
  });

  test('decorations from features', async ({ page }, testInfo) => {
    const { planner } = await load(page, {
      features: evalValue(`[{ id: 'wh', decorations: ctx => [
        { kind: 'working-hours', span: { allDay: false,
          start: Temporal.ZonedDateTime.from('2026-12-15T09:00[UTC]'),
          end: Temporal.ZonedDateTime.from('2026-12-15T17:00[UTC]') } }] }]`),
    });
    await expect(planner.decorations).toHaveCount(1);
    await expect(planner.decorations).toHaveAttribute('data-decoration', 'working-hours');
    await expectScreenshot(page, testInfo);
  });
});

test.describe('keyboard', () => {
  test('selects a range from the keyboard', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.slot(4, 10 * 60).focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(planner.slot(5, 10 * 60 + 30)).toBeFocused();
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'range', [
      { start: '2026-12-19T10:30:00+00:00[UTC]', end: '2026-12-19T12:00:00+00:00[UTC]' },
    ]);
  });

  test('previews keyboard edits until Enter', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.item('retro').focus();
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press('Shift+Alt+ArrowDown');
    await expect(planner.ghosts).toHaveCount(1);
    expect((await handle.getOutputLog())['moved']).toBeUndefined();
    await expect(planner.liveRegion.first()).toContainText('Press Enter to confirm');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'moved', [
      {
        item: 'retro',
        span: {
          allDay: false,
          start: '2026-12-18T11:15:00+00:00[UTC]',
          end: '2026-12-18T12:30:00+00:00[UTC]',
        },
        calendarId: 'work',
      },
    ]);
    expect((await handle.getOutputLog())['resized']).toBeUndefined();
    // Moved only once the app has applied it, however late.
    await expect(planner.liveRegion.first()).toHaveText('Change cancelled');
    await handle.setInputs({
      items: evalValue(`${ITEMS}.map(x => x.id !== 'retro' ? x : { ...x,
        start: x.start.add({ days: 1, minutes: 15 }), end: x.end.add({ days: 1, minutes: 30 }) })`),
    });
    await expect(planner.liveRegion.first()).toContainText('Retro moved to Friday, December 18');
  });

  test('announces a move to another calendar', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'day', layout: 'columns' });
    await planner.item('planning').focus();
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press('Enter');
    await handle.setInputs({
      items: evalValue(
        `${ITEMS}.map(x => x.id !== 'planning' ? x : { ...x, calendarId: 'family' })`
      ),
    });
    await expect(planner.liveRegion.first()).toContainText('Planning moved');
  });

  test('announces a range selected from the keyboard', async ({ page }) => {
    const { planner } = await load(page);
    await planner.slot(5, 9 * 60).focus();
    await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Shift+ArrowDown');
    await expect(planner.liveRegion.first()).toHaveText(
      /^\s*Selected: Saturday, December 19, 9:00\sAM\s*–\s*10:30\sAM\s*$/
    );
    await page.keyboard.press('Escape');
    await expect(planner.liveRegion.first()).toHaveText('Selection cleared');
    await expect(planner.selection).toHaveCount(0);
  });

  test('skips the slots the clocks skip', async ({ page }) => {
    // Europe/Berlin goes from 2:00 to 3:00 on 28 March 2027.
    const { handle, planner } = await load(
      page,
      { date: evalValue("Temporal.PlainDate.from('2027-03-28')"), zone: 'Europe/Berlin' },
      { attrs: '[timeZone]="inputs().zone"' }
    );
    await expect(planner.slot(6, 90)).toHaveAttribute('aria-label', / 1:30\sAM\s*–\s*3:00\sAM$/);
    await expect(planner.slot(6, 120)).not.toHaveAttribute('role');
    await expect(planner.slot(6, 150)).not.toHaveAttribute('aria-label');
    await planner.slot(6, 90).focus();
    await page.keyboard.press('ArrowDown');
    await expect(planner.slot(6, 180)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(planner.slot(6, 90)).toBeFocused();
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'slot', [
      {
        start: '2027-03-28T01:30:00+01:00[Europe/Berlin]',
        end: '2027-03-28T03:00:00+02:00[Europe/Berlin]',
      },
    ]);
  });

  test('describes the keys an item takes', async ({ page }) => {
    const { handle, planner } = await load(page, { readonly: false });
    await expect(planner.item('planning')).toHaveAccessibleDescription(
      /^Press Shift and the arrow keys to move.*Press Shift, Alt and the arrow keys/
    );
    await expect(planner.item('rent')).toHaveAccessibleDescription(/Press Control and Enter/);
    await expect(planner.item('rent')).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+Enter Meta+Enter'
    );
    await handle.setInputs({ readonly: true });
    await expect(planner.item('rent')).not.toHaveAttribute('aria-describedby');
  });

  test('the "+N more" list takes the focus and gives it back', async ({ page }) => {
    const { planner } = await load(page, { view: 'month', maxMonthItems: 2 });
    const button = planner.moreButtons.first();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(planner.moreDialog).toBeFocused();
    await expect(planner.moreDialog).toHaveAccessibleName('Monday, December 14');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    expect((await planner.moreItems.first().boundingBox())!.height).toBeGreaterThanOrEqual(24);
    await page.keyboard.press('Tab');
    await expect(planner.moreItems.first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('applies scrollTime to a new range until the user scrolls', async ({ page }) => {
    const { handle, planner, header } = await load(page, { scrollTime: '23:00' });
    const top = () => planner.timeGrid.evaluate(el => el.scrollTop);
    const opened = await top();
    expect(opened).toBeGreaterThan(400);
    await handle.setInputs({ scrollTime: '04:00' });
    await page.waitForTimeout(100);
    expect(await top()).toBe(opened);
    await header.next.click();
    await expect.poll(top).toBeLessThan(300);
    await planner.timeGrid.evaluate(el => (el.scrollTop = 30));
    await handle.setInputs({ scrollTime: '08:00' });
    await header.next.click();
    await header.expectTitle('Dec 21 – 27, 2026');
    expect(await top()).toBe(30);
  });

  test('resizes from the keyboard and cancels with Escape', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.item('retro').focus();
    await page.keyboard.press('Shift+Alt+ArrowDown');
    await page.keyboard.press('Escape');
    await expect(planner.ghosts).toHaveCount(0);
    await expect(planner.item('retro')).toBeFocused();
    await page.keyboard.press('Shift+Alt+ArrowDown');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'resized', [
      {
        item: 'retro',
        span: {
          allDay: false,
          start: '2026-12-17T11:00:00+00:00[UTC]',
          end: '2026-12-17T12:15:00+00:00[UTC]',
        },
      },
    ]);
  });

  test('moves between month days and pages', async ({ page }) => {
    const { planner, header } = await load(page, { view: 'month' });
    await planner.day('2026-12-31').focus();
    await page.keyboard.press('ArrowDown');
    await header.expectTitle('January 2027');
    await expect(planner.day('2027-01-07')).toBeFocused();
  });

  test('Home and End stay in the week when edge days are hidden', async ({ page }) => {
    const { planner } = await load(page, { view: 'month', hiddenDays: ['saturday', 'sunday'] });
    await planner.day('2026-12-16').focus();
    await page.keyboard.press('End');
    await expect(planner.day('2026-12-18')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(planner.day('2026-12-14')).toBeFocused();
  });

  test('opens a month day with Alt+Enter', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'month' });
    await planner.day('2026-12-16').focus();
    await page.keyboard.press('Alt+Enter');
    await expectOutput(handle, 'day', ['2026-12-16']);
    await planner.expectView('day');
  });

  test('toggles a task with Control+Enter', async ({ page }) => {
    const { handle, planner } = await load(page);
    await planner.item('rent').focus();
    await page.keyboard.press('Control+Enter');
    await expectOutput(handle, 'action', ['rent toggle']);
    expect((await handle.getOutputLog())['click']).toBeUndefined();
  });

  test('keeps a slot tab stop when the last slot is shorter', async ({ page }) => {
    const { planner } = await load(page, {
      dayStart: '07:00',
      dayEnd: '19:30',
      slotDuration: 'PT1H',
    });
    await planner.slot(1, 8 * 60).focus();
    await page.keyboard.press('End');
    await expect(planner.slot(1, 19 * 60)).toBeFocused();
  });
});

test.describe('templates', () => {
  test('custom item type and template', async ({ page }, testInfo) => {
    const { planner } = await load(
      page,
      {
        items: evalValue(`[{ id: 'b1', type: 'booking', calendarId: 'work', title: 'Room A',
          at: Temporal.ZonedDateTime.from('2026-12-15T10:00[UTC]') }]`),
        itemTypes: evalValue(`[{ type: 'booking', span: b => ({ allDay: false, start: b.at,
          end: b.at.add({ hours: 2 }) }), resizable: false }]`),
      },
      {
        content: `<ng-template jigPlannerItemType="booking" let-item let-time="timeLabel">
          <b data-testid="booking">{{ item.title }} · {{ time }}</b>
        </ng-template>`,
      }
    );
    await expect(page.getByTestId('booking')).toHaveText('Room A · 10:00 AM – 12:00 PM');
    await expect(planner.item('b1').locator('[data-edge]')).toHaveCount(0);
    await expectScreenshot(planner.item('b1'), testInfo);
  });
});

// Dense calendar items are shorter than 24px by design; every item is also reachable by keyboard.
const A11Y = { disableRules: ['target-size'] };

test.describe('a11y', () => {
  test('week has no violations', async ({ page }) => {
    await load(page);
    await expectNoA11yViolations(page, A11Y);
  });

  test('month has no violations', async ({ page }) => {
    await load(page, { view: 'month' });
    await expectNoA11yViolations(page, A11Y);
  });

  test('year has no violations', async ({ page }) => {
    await load(page, { view: 'year' });
    await expectNoA11yViolations(page, A11Y);
  });

  test('agenda has no violations', async ({ page }) => {
    await load(page, { view: 'agenda' });
    await expectNoA11yViolations(page, A11Y);
  });
});

test.describe('rtl', () => {
  test('week mirrors', async ({ page }, testInfo) => {
    await useRtl(page);
    const { handle, planner } = await load(page);
    await planner.item('retro').focus();
    await page.keyboard.press('Shift+ArrowLeft');
    await page.keyboard.press('Enter');
    await expectOutput(handle, 'moved', [
      {
        item: 'retro',
        span: {
          allDay: false,
          start: '2026-12-18T11:00:00+00:00[UTC]',
          end: '2026-12-18T12:00:00+00:00[UTC]',
        },
        calendarId: 'work',
      },
    ]);
    await expectScreenshot(page, testInfo);
  });
});

test.describe('swipe', () => {
  const WIDTH = 1100;
  const WEEK_BEFORE = `Temporal.PlainDate.from('2026-12-08')`;
  const january = '[data-day="2027-01-15"]';

  async function loadMonth(
    page: Page,
    swipe: 'full' | 'grid' = 'full',
    options: { search?: string } = {}
  ) {
    const items = `[...${ITEMS}, { id: 'skating', type: 'event', calendarId: 'me', title: 'Skating', start: Temporal.PlainDate.from('2027-01-13') }]`;
    const loaded = await load(page, { view: 'month', swipe, items: evalValue(items) }, options);
    await expect(loaded.planner.months).toHaveCount(3);
    const start = await loaded.planner.shownMonth.boundingBox();
    const dates = async () => (await loaded.handle.getOutputLog())['date'] ?? [];
    const left = async () =>
      ((await loaded.planner.shownMonth.boundingBox())?.x ?? 0) - (start?.x ?? 0);
    return { ...loaded, dates, left };
  }

  test('is off by default', async ({ page }) => {
    const { planner, header } = await load(page, { view: 'month' });
    await planner.swipe(-600);
    await header.expectTitle('December 2026');
    await expect(planner.months).toHaveCount(1);
  });

  test('the next month follows the finger and shows once released', async ({ page }) => {
    const { planner, header, dates, left } = await loadMonth(page);
    await planner.swipe(-500, { release: false });
    await expect(planner.locator).toHaveAttribute('data-swiping', '');
    expect(await left()).toBeCloseTo(-500, 0);
    const next = planner.months.nth(2);
    expect((await next.boundingBox())?.x).toBeCloseTo(
      ((await planner.shownMonth.boundingBox())?.x ?? 0) + WIDTH,
      0
    );
    await expect(next.locator('[data-item-id="skating"]')).toHaveCount(1);
    await expect(next).toHaveAttribute('inert', '');
    await header.expectTitle('December 2026');
    expect(await dates()).toEqual([]);

    await planner.touch('pointerup', { x: 50, y: 400 });
    await header.expectTitle('January 2027');
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await dates()).toEqual(['2027-01-15']);
    expect(await left()).toBeCloseTo(0, 0);
    await expect(planner.item('skating')).toBeVisible();
    await expect(planner.months).toHaveCount(3);
  });

  test('a short slow swipe springs back and a flick pages', async ({ page }) => {
    const { planner, header, dates, left } = await loadMonth(page);
    await planner.swipe(-300, { hold: 200 });
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await left()).toBeCloseTo(0, 0);
    expect(await dates()).toEqual([]);
    await planner.swipe(300);
    await header.expectTitle('November 2026');
  });

  test('a slow drag that catches a moving month does not turn it back', async ({ page }) => {
    const { planner, header } = await loadMonth(page, 'full', { search: '?animations' });
    await planner.holdGlide(0.1, () => header.next.click());
    await planner.swipe(-60, { hold: 200 });
    await header.expectTitle('January 2027');
  });

  test('grid shows the items once the month has come to rest', async ({ page }) => {
    const { planner } = await loadMonth(page, 'grid');
    await planner.swipe(-500, { release: false });
    const next = planner.months.nth(2);
    await expect(next.locator(january)).toHaveCount(1);
    await expect(next.locator('[data-item-id]')).toHaveCount(0);
    await expect(planner.item('trip')).toHaveCount(1);
    await planner.touch('pointerup', { x: 50, y: 400 });
    await expect(planner.item('skating')).toBeVisible();
  });

  test('a vertical touch and a second finger are no swipe', async ({ page }) => {
    const { planner, dates, left } = await loadMonth(page);
    await planner.touch('pointerdown', { x: 700, y: 300 });
    await planner.touch('pointermove', { x: 690, y: 340 });
    await planner.touch('pointermove', { x: 100, y: 340 });
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    await planner.touch('pointerup', { x: 100, y: 340 });

    await planner.swipe(-500, { release: false });
    await planner.touch('pointerdown', { x: 300, y: 500 }, 2);
    await planner.touch('pointerup', { x: 200, y: 400 });
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await left()).toBeCloseTo(0, 0);
    expect(await dates()).toEqual([]);
  });

  test('a long press still moves an item', async ({ page }) => {
    const { handle, planner, header } = await loadMonth(page);
    const box = await planner.item('retro').boundingBox();
    const from = { x: (box?.x ?? 0) + 20, y: (box?.y ?? 0) + 8 };
    await planner.touch('pointerdown', from);
    await expect(planner.locator).toHaveAttribute('data-dragging', 'move');
    const to = { x: from.x - WIDTH / 7, y: from.y };
    await planner.touch('pointermove', to);
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    await planner.touch('pointerup', to);
    await expectOutput(handle, 'moved', [
      expect.objectContaining({ item: 'retro' }) as unknown as string,
    ]);
    await header.expectTitle('December 2026');
  });

  test('is mirrored in right-to-left layouts', async ({ page }) => {
    await useRtl(page);
    const { planner, header, left } = await loadMonth(page);
    await planner.swipe(600);
    await header.expectTitle('January 2027');
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await left()).toBeCloseTo(0, 0);
  });

  test('quick swipes and steps in a row all count', async ({ page }) => {
    const { planner, header, dates, left } = await loadMonth(page, 'full', {
      search: '?animations',
    });
    await page.addStyleTag({
      content: 'jig-planner { --jig-planner-swipe-duration: 2s !important; }',
    });
    await header.next.click();
    await expect(planner.locator).toHaveAttribute('data-swiping', '');
    expect(await left()).toBeGreaterThan(0);
    await planner.swipe(-300);
    await planner.swipe(-300);
    await header.next.click();
    await header.expectTitle('April 2027');
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await left()).toBeCloseTo(0, 0);
    expect(await dates()).toHaveLength(4);
    await expect(planner.months).toHaveCount(3);
  });

  test('nothing glides under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { planner, header, left } = await loadMonth(page, 'full', { search: '?animations' });
    await page.addStyleTag({
      content: 'jig-planner { --jig-planner-swipe-duration: 60s !important; }',
    });
    await header.next.click();
    await header.expectTitle('January 2027');
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await left()).toBeCloseTo(0, 0);
  });

  test('keyboard paging and Today land on the shown month', async ({ page }) => {
    const { planner, header } = await loadMonth(page);
    await planner.day('2026-12-31').focus();
    await page.keyboard.press('PageDown');
    await header.expectTitle('January 2027');
    await expect(planner.day('2027-01-31')).toBeFocused();
    await header.today.click();
    await header.expectTitle('December 2026');
    await expect(planner.months).toHaveCount(3);
  });

  test('has no violations', async ({ page }) => {
    await loadMonth(page);
    await expectNoA11yViolations(page, A11Y);
  });

  for (const [view, next, count] of [
    ['day', '2026-12-16', 1],
    ['week', '2026-12-22', 7],
    ['year', '2027-12-15', 0],
    ['agenda', '2027-01-14', 0],
  ] as const) {
    test(`the ${view} view pages by a swipe and by the buttons`, async ({ page }) => {
      const { planner, header, handle } = await load(page, { view, swipe: 'full' });
      await expect(planner.pages).toHaveCount(3);
      await expect(planner.dayHeaders).toHaveCount(count);
      const fills = (await planner.locator.boundingBox())?.height ?? 0;
      expect((await planner.shownPage.boundingBox())?.height).toBeCloseTo(fills, 0);
      await planner.swipe(-500);
      await expect(planner.locator).not.toHaveAttribute('data-swiping');
      await header.previous.click();
      await expect(planner.locator).not.toHaveAttribute('data-swiping');
      expect((await handle.getOutputLog())['date']).toEqual([next, '2026-12-15']);
      await expect(planner.pages).toHaveCount(3);
      await expectNoA11yViolations(page, A11Y);
    });
  }

  test('grid leaves the items out of the neighbouring weeks until they rest', async ({ page }) => {
    const { planner } = await load(page, { swipe: 'grid', date: evalValue(WEEK_BEFORE) });
    await expect(planner.pages).toHaveCount(3);
    await planner.swipe(-500, { release: false });
    const next = planner.pages.nth(2);
    await expect(next.locator('[data-day="2026-12-15"]')).toHaveCount(1);
    await expect(next.locator('[data-item-id]')).toHaveCount(0);
    await planner.touch('pointerup', { x: 50, y: 400 });
    await expect(planner.item('planning')).toBeVisible();
  });

  test('switching the view while swiping is on shows the new view', async ({ page }) => {
    const { planner, header } = await load(page, { swipe: 'full' });
    for (const [index, view] of (['day', 'week', 'month', 'year', 'agenda'] as const).entries()) {
      await header.selectViewByIndex(index);
      await planner.expectView(view);
      await expect(planner.pages).toHaveCount(3);
    }
  });

  test('paging the week keeps the hours in view and the focused slot', async ({ page }) => {
    const { planner, header } = await load(page, { swipe: 'full' });
    await expect(planner.pages).toHaveCount(3);
    const top = () => planner.timeGrid.evaluate(el => el.scrollTop);
    await planner.slot(2, 960).focus();
    await planner.timeGrid.evaluate(el => (el.scrollTop = 500));
    await expect.poll(top).toBe(500);
    await planner.swipe(-500);
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await top()).toBe(500);
    await expect(planner.slot(2, 960)).toBeFocused();
    await header.next.click();
    await header.today.click();
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    await expect.poll(top).toBe(500);
  });

  test('a week wider than the planner scrolls first and pages at its edge', async ({ page }) => {
    const { planner, handle } = await load(page, { swipe: 'full' });
    await planner.locator.evaluate(el => (el.style.width = '400px'));
    await expect(planner.timeGrid).toHaveAttribute('data-scrolls-sideways', '');
    await expect(planner.pages).toHaveCount(3);
    const fromEnd = () =>
      planner.timeGrid.evaluate(el => el.scrollWidth - el.clientWidth - el.scrollLeft);
    const dates = async () => (await handle.getOutputLog())['date'] ?? [];
    await planner.swipe(-190);
    expect(await dates()).toEqual([]);
    await planner.swipe(190);
    await expect.poll(dates).toEqual(['2026-12-08']);
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await fromEnd()).toBeLessThanOrEqual(1);
    await planner.swipe(-190);
    await expect.poll(dates).toEqual(['2026-12-08', '2026-12-15']);
    await expect(planner.locator).not.toHaveAttribute('data-swiping');
    expect(await planner.timeGrid.evaluate(el => el.scrollLeft)).toBe(0);
  });

  test.describe('with real touches', () => {
    test.use({ hasTouch: true });

    test('a wide week scrolls under the finger and pages at its edge', async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
      const { planner, handle } = await load(page, { swipe: 'full' });
      await planner.locator.evaluate(el => (el.style.width = '400px'));
      await expect(planner.timeGrid).toHaveAttribute('data-scrolls-sideways', '');
      await expect(planner.pages).toHaveCount(3);
      const cdp = await page.context().newCDPSession(page);
      const left = () => planner.timeGrid.evaluate(el => el.scrollLeft);
      const dates = async () => (await handle.getOutputLog())['date'] ?? [];
      await drag(cdp, line(-200, 5), 300);
      await expect.poll(left).toBeGreaterThan(100);
      expect(await dates()).toEqual([]);
      await planner.timeGrid.evaluate(el => (el.scrollLeft = el.scrollWidth));
      await drag(cdp, line(-250, 5), 350);
      await expect.poll(dates).toEqual(['2026-12-22']);
      await expect(planner.locator).not.toHaveAttribute('data-swiping');
      expect(await left()).toBe(0);
    });

    /** Sends a touch from (700, 400) through points relative to it. */
    async function drag(cdp: CDPSession, points: [number, number][], fromX = 700) {
      const at = ([x, y]: [number, number]) => [{ x: fromX + x, y: 400 + y }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at([0, 0]) });
      for (const point of points) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(point) });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }

    /** Ten evenly spaced points on the way to (x, y). */
    const line = (x: number, y: number) =>
      Array.from({ length: 10 }, (_, i): [number, number] => [
        (x * (i + 1)) / 10,
        (y * (i + 1)) / 10,
      ]);

    test('sideways pages, up and down does not', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
      const { planner, header, handle } = await loadMonth(page);
      const cdp = await page.context().newCDPSession(page);
      await drag(cdp, line(20, -300));
      await header.expectTitle('December 2026');
      await drag(cdp, line(-500, 30));
      await header.expectTitle('January 2027');
      await expect(planner.locator).not.toHaveAttribute('data-swiping');
      const log = await handle.getOutputLog();
      expect([log['slot'], log['click'], log['day'], log['range']]).toEqual(
        Array(4).fill(undefined)
      );
    });

    for (const [name, x, travel, title] of [
      ['outgoing', 100, 700, 'December 2026'],
      ['incoming', 1000, -980, 'February 2027'],
    ] as const) {
      test(`a steep swipe on the moving ${name} month does not scroll the page`, async ({
        page,
        browserName,
      }) => {
        test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
        const { planner, header } = await loadMonth(page, 'full', { search: '?animations' });
        await page.addStyleTag({ content: 'body { height: 3000px !important; }' });
        const cdp = await page.context().newCDPSession(page);
        await planner.holdGlide(0.5, () => header.next.click());
        const side = Math.sign(travel);
        await drag(cdp, [[16 * side, -20], [32 * side, -28], ...line(travel, -60).slice(3)], x);
        await page.waitForTimeout(200);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        await header.expectTitle(title);
      });
    }

    test('a swipe that starts in a steep arc does not scroll the page', async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
      const { header } = await loadMonth(page);
      await page.addStyleTag({ content: 'body { height: 3000px !important; }' });
      const cdp = await page.context().newCDPSession(page);
      await drag(cdp, [[-5, -9], [-9, -18], [-16, -24], [-33, -28], ...line(-500, -40).slice(1)]);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await header.expectTitle('January 2027');
    });

    test('up and down scrolls the page, even right after a swipe', async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
      const { planner, header } = await loadMonth(page, 'full', { search: '?animations' });
      await page.addStyleTag({ content: 'body { height: 3000px !important; }' });
      const cdp = await page.context().newCDPSession(page);
      await planner.holdGlide(0.5, () => header.next.click());
      await drag(cdp, line(-60, -300), 1000);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      await header.expectTitle('January 2027');
      await expect(planner.locator).not.toHaveAttribute('data-swiping');
    });

    test('a swipe that curves away keeps the page in place', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
      const { header } = await loadMonth(page);
      await page.addStyleTag({ content: 'body { height: 3000px !important; }' });
      const cdp = await page.context().newCDPSession(page);
      await drag(cdp, [
        [-7, -5],
        [-9, -8],
        [-11, -40],
        [-60, -90],
        [-200, -100],
        [-400, -100],
        [-560, -100],
      ]);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await header.expectTitle('January 2027');
    });
  });
});

test.describe('options', () => {
  test('timeFormat changes the hours and item times', async ({ page }) => {
    const { planner } = await load(page, { timeFormat: { hour: '2-digit', hourCycle: 'h23' } });
    await expect(planner.locator.getByText('14:00', { exact: true }).first()).toBeAttached();
    await expect(planner.locator.getByText(/\d (AM|PM)/)).toHaveCount(0);
  });

  test('nowIndicator=false drops the now line', async ({ page }) => {
    const { planner } = await load(page, { nowIndicator: false });
    await planner.expectView('week');
    await expect(planner.nowLine).toHaveCount(0);
  });

  test('weekNumbers label every week of the month', async ({ page }) => {
    const { planner } = await load(page, { view: 'month', weekNumbers: true });
    await expect(planner.locator.getByText('51', { exact: true })).toBeVisible();
  });

  test('drillDown=false reports a clicked day without changing the view', async ({ page }) => {
    const { handle, planner } = await load(page, { view: 'year', drillDown: false });
    await planner.day('2026-03-04').click();
    await expectOutput(handle, 'day', ['2026-03-04']);
    await planner.expectView('year');
  });

  test('visibleRangeChange emits the first day and the day after the last', async ({ page }) => {
    const { handle, header } = await load(
      page,
      {},
      { attrs: `(visibleRangeChange)="output('visible', inputs().json($event))"` }
    );
    await header.next.click();
    await expectOutput(handle, 'visible', [
      { start: '2026-12-14', end: '2026-12-21' },
      { start: '2026-12-21', end: '2026-12-28' },
    ]);
  });

  for (const externalDrop of [true, false]) {
    test(`a drop from outside with externalDrop=${externalDrop}`, async ({ page }) => {
      const { handle, planner } = await load(
        page,
        { view: 'month', externalDrop },
        {
          attrs: `(externalDropped)="output('dropped', $event.start.toString() + ' ' + $event.dataTransfer.getData('text'))"`,
        }
      );
      await planner.day('2026-12-09').evaluate(day => {
        const box = day.getBoundingClientRect();
        const dataTransfer = new DataTransfer();
        dataTransfer.setData('text', 'Task 1');
        day.dispatchEvent(
          new DragEvent('drop', {
            bubbles: true,
            cancelable: true,
            clientX: box.x + box.width / 2,
            clientY: box.y + box.height - 4,
            dataTransfer,
          })
        );
      });
      await expectOutput(handle, 'dropped', externalDrop ? ['2026-12-09 Task 1'] : undefined);
    });
  }

  test('an item type template limited to a placement leaves the others alone', async ({ page }) => {
    const { planner } = await load(
      page,
      {},
      {
        content: `<ng-template jigPlannerItemType="event" jigPlannerItemTypePlacement="all-day" let-item>
          <b data-testid="custom">{{ item.title }}</b>
        </ng-template>`,
      }
    );
    await expect(planner.item('trip').getByTestId('custom')).toHaveText('Ski trip');
    await expect(planner.item('review')).toBeVisible();
    await expect(planner.item('review').getByTestId('custom')).toHaveCount(0);
  });

  test('a decoration template renders its kind', async ({ page }) => {
    const { planner } = await load(
      page,
      {
        features: evalValue(`[{ id: 'wh', decorations: ctx => [
          { kind: 'working-hours', span: { allDay: false,
            start: Temporal.ZonedDateTime.from('2026-12-15T09:00[UTC]'),
            end: Temporal.ZonedDateTime.from('2026-12-15T17:00[UTC]') } }] }]`),
      },
      {
        content: `<ng-template jigPlannerDecoration="working-hours"><b data-testid="hours">Hours</b></ng-template>`,
      }
    );
    await expect(planner.decorations.getByTestId('hours')).toHaveText('Hours');
  });
});

test('firstDayOfWeek starts the week on that day', async ({ page }) => {
  const { header } = await load(page, { firstDayOfWeek: 'sunday' });
  await header.expectTitle('Dec 13 – 19, 2026');
});

test('snap is the step an item moves by', async ({ page }) => {
  const { handle, planner } = await load(page, { snap: 'PT1H' });
  await planner.dragItem('retro', planner.slot(3, 14 * 60 + 30));
  const [move] = (await handle.getOutputLog())['moved'] ?? [];
  expect(move.span.start).toMatch(/T1\d:00/);
});
