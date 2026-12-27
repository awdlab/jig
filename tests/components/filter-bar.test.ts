import test, { expect } from '../helper/test';
import { evalValue, expectOutput, loadComponent } from '../helper/load-component';
import { JigFilterBarHarness } from '@awdlab/jig-playwright';
import { expectNoA11yViolations } from '../helper/axe';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

const USERS = [
  { name: 'Ann', email: 'ann@gmail.com', role: 'Admin', joined: '2024-01-15' },
  { name: 'Bo', email: 'bo@work.com', role: 'User', joined: '2023-06-01' },
  { name: 'Cal', email: 'cal@gmail.com', role: 'User', joined: '2024-03-20' },
];

const PROPERTIES = [
  { key: 'name', label: 'Name', dataType: 'string' },
  { key: 'email', label: 'Email', dataType: 'string' },
  { key: 'role', label: 'Role', dataType: 'list' },
  { key: 'joined', label: 'Joined', dataType: 'date' },
];

const TEMPLATE = `
  <jig-filter-bar
    [data]="inputs().data"
    [properties]="inputs().properties"
    [searchDebounce]="inputs().searchDebounce"
    (filterChange)="output('config', $event)"
    (filterResultChange)="output('filtered', $event)"
    style="width: 420px"
  />
`;

function load(page: Parameters<typeof loadComponent>[0], inputs: Record<string, unknown> = {}) {
  return loadComponent(
    page,
    { template: TEMPLATE, imports: ['filterBar'] },
    { inputs: { data: USERS, properties: PROPERTIES, searchDebounce: 0, ...inputs } }
  );
}

const bar = (page: Parameters<typeof loadComponent>[0]) =>
  new JigFilterBarHarness(page.locator('jig-filter-bar'));

const names = (rows: unknown): string[] =>
  (rows as { name: string }[] | undefined)?.map(r => r.name) ?? [];

test('narrows the data by the search text', async ({ page }) => {
  const handle = await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.searchInput().fill('gmail');
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann', 'Cal']);
  }).toPass();
});

test('searches every declared property by default', async ({ page }) => {
  const handle = await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  // 'Admin' appears only in the role property.
  await bar.searchInput().fill('Admin');
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann']);
  }).toPass();
});

test('searches the whole item when no properties are declared', async ({ page }) => {
  const handle = await load(page, { properties: null });
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.searchInput().fill('Admin');
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann']);
  }).toPass();
});

test('renders no filter trigger without properties', async ({ page }) => {
  await load(page, { properties: null });
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await expect(bar.searchInput().locator).toBeVisible();
  await expect(bar.filterTrigger()).toHaveCount(0);
});

test('narrows by a condition and the search text together', async ({ page }) => {
  const handle = await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  await builder.expectOpened(true);

  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  const operator = builder.getOperatorSelectByIndex(0);
  await operator.open();
  await operator.clickItemByText('Contains');
  await builder.getValueInputByIndex(0).fill('gmail');

  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann', 'Cal']);
  }).toPass();

  await bar.searchInput().fill('Cal');
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Cal']);
  }).toPass();
});

test('shows the active condition count on the trigger badge', async ({ page }) => {
  await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  await builder.getValueInputByIndex(0).fill('gmail');

  await expect(bar.badge()).toHaveText('1');
});

test('renders one removable chip per active condition', async ({ page }) => {
  const handle = await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  await builder.getValueInputByIndex(0).fill('gmail');

  await expect(bar.chips()).toHaveCount(1);
  await expect(bar.chips().first()).toContainText('Email');

  await bar.removeChip(0);
  await expect(bar.chips()).toHaveCount(0);
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(log['config']?.at(-1)).toBeNull();
  }).toPass();
});

test('emits config and leaves the data untouched when filterLocally is false', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-filter-bar
          [data]="inputs().data"
          [properties]="inputs().properties"
          [filterLocally]="false"
          [searchDebounce]="0"
          (filterChange)="output('config', $event)"
          (filterResultChange)="output('filtered', $event)"
          style="width: 420px"
        />
      `,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, properties: PROPERTIES } }
  );

  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));
  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  await builder.getValueInputByIndex(0).fill('gmail');

  await expect(bar.chips()).toHaveCount(1);
  const log = await handle.getOutputLog();
  expect(log['config']?.at(-1)).toBeTruthy();
  expect(log['filtered']).toBeUndefined();
});

test('holds the typed text back until the debounce elapses', async ({ page }) => {
  const handle = await load(page, { searchDebounce: 1500 });
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.searchInput().fill('Ann');
  // Still unfiltered while the timer runs; a removed debounce would already show Ann alone.
  expect(names((await handle.getOutputLog())['filtered']?.at(-1))).toEqual(['Ann', 'Bo', 'Cal']);

  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann']);
  }).toPass({ timeout: 5000 });
});

test('accessibility (axe)', async ({ page }) => {
  await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  await builder.getValueInputByIndex(0).fill('gmail');

  await expectNoA11yViolations(page);
});

test('matches the screenshot with search text and a chip', async ({ page }, testInfo) => {
  await load(page);
  const bar = new JigFilterBarHarness(page.locator('jig-filter-bar'));

  await bar.filterTrigger().click();
  const builder = bar.filterBuilder();
  const property = builder.getPropertySelectByIndex(0);
  await property.open();
  await property.clickItemByText('Email');
  await builder.getValueInputByIndex(0).fill('gmail');
  // The chip only appears once auto-apply commits, so close after it lands.
  await expect(bar.chips()).toHaveCount(1);
  await page.keyboard.press('Escape');
  await builder.expectOpened(false);
  await bar.searchInput().fill('Ann');

  await expectScreenshot(page, testInfo, 'chip');
});

test('a projected filter template replaces the popover rows', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-filter-bar
          [data]="inputs().data"
          [properties]="inputs().properties"
          [searchDebounce]="0"
          (filterChange)="output('config', $event)"
          (filterResultChange)="output('filtered', $event)"
          style="width: 420px"
        >
          <ng-template #filter let-setValue="setValue">
            <button
              type="button"
              data-testid="ann-only"
              (click)="
                setValue({
                  matchMode: 'all',
                  conditions: [{ property: 'name', operator: 'isEqual', rawValue: 'Ann' }]
                })
              "
            >
              Ann only
            </button>
          </ng-template>
        </jig-filter-bar>
      `,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, properties: PROPERTIES } }
  );

  const builder = bar(page).filterBuilder();
  await bar(page).filterTrigger().click();
  await expect(page.getByTestId('ann-only')).toBeVisible();
  // The condition rows are gone — no property select is rendered for row 0.
  await expect(builder.getPropertySelectByIndex(0).locator).toHaveCount(0);

  await page.getByTestId('ann-only').click();
  await expect(async () => {
    const log = await handle.getOutputLog();
    expect(names(log['filtered']?.at(-1))).toEqual(['Ann']);
  }).toPass();
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await load(page);
  await bar(page).searchInput().fill('Ann');
  await expectScreenshot(page, testInfo);
});

test('searchText can be set from outside and follows the search box', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-filter-bar [data]="inputs().data" [searchDebounce]="0" [searchText]="inputs().text"
        (searchTextChange)="output('text', $event)" (filterResultChange)="output('filtered', $event)" />`,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, text: 'work' } }
  );
  await bar(page).searchInput().expectValue('work');
  expect(names((await handle.getOutputLog())['filtered']?.at(-1))).toEqual(['Bo']);

  await bar(page).searchInput().fill('ann');
  await expectOutput(handle, 'text', ['ann']);
});

test('searchSelector decides which text is searched', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-filter-bar [data]="inputs().data" [searchDebounce]="0" searchText="gmail"
        [searchSelector]="inputs().selector" (filterResultChange)="output('filtered', $event)" />`,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, selector: evalValue('user => user.name') } }
  );
  expect((await handle.getOutputLog())['filtered']?.at(-1)).toEqual([]);

  await bar(page).searchInput().fill('ann');
  await expect
    .poll(async () => names((await handle.getOutputLog())['filtered']?.at(-1)))
    .toEqual(['Ann']);
});

test('showActiveFilters=false filters without chips', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-filter-bar [data]="inputs().data" [properties]="inputs().properties" [showActiveFilters]="false" />`,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, properties: PROPERTIES } }
  );
  await bar(page).filterTrigger().click();
  await bar(page).filterBuilder().getValueInputByIndex(0).fill('Ann');
  await expect(bar(page).badge()).toHaveText('1');
  await expect(bar(page).chips()).toHaveCount(0);
});

test('childrenKey keeps a group whose children match', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-filter-bar [data]="inputs().data" [properties]="inputs().properties" childrenKey="members"
        (filterResultChange)="output('filtered', $event)" />`,
      imports: ['filterBar'],
    },
    {
      inputs: {
        data: [
          { name: 'Admins', members: [USERS[0]] },
          { name: 'Users', members: [USERS[1], USERS[2]] },
        ],
        properties: PROPERTIES,
      },
    }
  );
  await bar(page).filterTrigger().click();
  await bar(page).filterBuilder().getValueInputByIndex(0).fill('Ann');
  await expect
    .poll(async () => names((await handle.getOutputLog())['filtered']?.at(-1)))
    .toEqual(['Admins']);
});

test('allowMultiple=false limits the filter to one condition', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-filter-bar [data]="inputs().data" [properties]="inputs().properties" [allowMultiple]="inputs().multiple" />`,
      imports: ['filterBar'],
    },
    { inputs: { data: USERS, properties: PROPERTIES, multiple: true } }
  );
  await bar(page).filterTrigger().click();
  await expect(bar(page).filterBuilder().addConditionButton()).toBeVisible();
  await handle.setInputs({ multiple: false });
  await expect(bar(page).filterBuilder().addConditionButton()).toHaveCount(0);
});
