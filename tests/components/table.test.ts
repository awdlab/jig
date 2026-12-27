import test, { expect } from '../helper/test';
import { JigFilterFieldHarness, JigTableHarness } from '@awdlab/jig-playwright';
import { loadComponent, evalValue } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

import type { TemplateType } from '../../apps/test-wrapper/src/app/window.js';

const TABLE_ROWS = [
  { id: 1, name: 'Alice', dept: 'Engineering' },
  { id: 2, name: 'Bob', dept: 'Design' },
  { id: 3, name: 'Carol', dept: 'Engineering' },
  { id: 4, name: 'Dave', dept: 'Marketing' },
  { id: 5, name: 'Eve', dept: 'Design' },
];

const TABLE_TEMPLATE = `
  <jig-table
    #table
    style="height: 400px"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [loading]="inputs().loading"
    [selectionMode]="inputs().selectionMode"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th [jigTableTh]="table.column('name')">Name</th>
        <th [jigTableTh]="table.column('dept')">Dept</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd>{{ row.data.name }}</td>
        <td jigTableTd>{{ row.data.dept }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

const TABLE_TEMPLATE_WITH_SELECTION = `
  <jig-table
    #table
    style="height: 400px"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [selectionMode]="inputs().selectionMode"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th jigTableSelectionColumn></th>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th [jigTableTh]="table.column('name')">Name</th>
        <th [jigTableTh]="table.column('dept')">Dept</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableSelectionColumn></td>
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd>{{ row.data.name }}</td>
        <td jigTableTd>{{ row.data.dept }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

function table(page: import('@playwright/test').Page) {
  return new JigTableHarness(page.locator('jig-table'));
}

function getBodyRows(page: import('@playwright/test').Page) {
  return table(page).rows;
}

test('click row selects it', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'single' },
    }
  );

  const rows = getBodyRows(page);
  await rows.nth(1).click();

  await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'false');
  await expect(rows.nth(2)).toHaveAttribute('aria-selected', 'false');
});

test('click different row replaces selection', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'single' },
    }
  );

  const rows = getBodyRows(page);
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'true');

  await rows.nth(2).click();
  await expect(rows.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'false');
});

test('no checkbox column without selection directive', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'single' },
    }
  );

  // Anchor on the rendered rows first so the negative assertion runs against a
  // fully-rendered table, not a not-yet-mounted one (which would pass trivially).
  await expect(getBodyRows(page)).toHaveCount(TABLE_ROWS.length);
  await expect(page.locator('jig-checkbox')).toHaveCount(0);
});

test('checkbox column is rendered', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'multi' },
    }
  );

  const grid = table(page);
  await grid.expectRowCount(TABLE_ROWS.length);
  await grid.selectAll.expectValue(false);
  await grid.getRowCheckboxByIndex(0).expectValue(false);

  // Header checkbox + 5 row checkboxes
  await expect(page.locator('jig-checkbox')).toHaveCount(6);
});

test('click row toggles selection', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'multi' },
    }
  );

  const grid = table(page);
  await grid.getRowByIndex(0).click();
  await grid.getRowByIndex(2).click();

  await grid.expectSelected(0);
  await grid.expectSelected(1, false);
  await grid.expectSelected(2);
  await grid.expectSelectedCount(2);
});

test('click same row twice deselects it', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'multi' },
    }
  );

  const rows = getBodyRows(page);
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'true');

  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'false');
});

test('aria-multiselectable is set on table', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'multi' },
    }
  );

  // aria-multiselectable lives on the grid element (the <table role="grid">),
  // not the host, so it is valid ARIA for the grid role.
  await expect(table(page).grid).toHaveAttribute('aria-multiselectable', 'true');
});

test('no aria-selected when selection is disabled', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: null },
    }
  );

  await expect(page.locator('jig-table')).toBeVisible();
  const firstRow = page.locator('tbody tr').first();
  await expect(firstRow).toBeVisible();
  await expect(firstRow).not.toHaveAttribute('aria-selected');
});

test('no aria-multiselectable when selection is disabled', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: null },
    }
  );

  await expect(page.locator('table[role="grid"]')).not.toHaveAttribute('aria-multiselectable');
});

const TABLE_TEMPLATE_SORTABLE = `
  <jig-table
    #table
    style="height: 400px"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [sortClearable]="inputs().sortClearable ?? true"
    [sortLocally]="inputs().sortLocally ?? true"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th [jigTableTh]="table.column('name')" [jigTableSortableColumn]>Name</th>
        <th [jigTableTh]="table.column('dept')">Dept</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd>{{ row.data.name }}</td>
        <td jigTableTd>{{ row.data.dept }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

test('exposes grid/rowgroup/row/columnheader/gridcell roles', async ({ page }) => {
  // The theme applies `display: grid`, which strips native table semantics —
  // these explicit roles restore them for assistive tech.
  await loadComponent(
    page,
    { template: TABLE_TEMPLATE, imports: ['tableModule', 'template'] },
    { inputs: { rows: TABLE_ROWS, selectionMode: null } }
  );

  await expect(page.locator('table[role="grid"]')).toHaveCount(1);
  await expect(page.locator('thead[role="rowgroup"]')).toHaveCount(1);
  await expect(page.locator('tbody[role="rowgroup"]')).toHaveCount(1);
  await expect(page.locator('thead tr[role="row"]')).toHaveCount(1);
  // 3 declared header cells become columnheaders.
  await expect(page.locator('th[role="columnheader"]')).toHaveCount(3);
  // Every body data cell is a gridcell (5 rows x 3 columns).
  await expect(page.locator('td[role="gridcell"]')).toHaveCount(15);
});

test('sortable header cycles aria-sort none -> ascending -> descending -> none', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_SORTABLE,
      imports: ['tableModule', 'template', 'tableSortableColumn'],
    },
    { inputs: { rows: TABLE_ROWS } }
  );

  // The sortable column is the only header carrying aria-sort. (The
  // `[jigTableSortableColumn]` binding is a property, not a DOM attribute, so
  // it can't be used as a selector.)
  const grid = table(page);
  // The sortable column is the second header in this template.
  await expect(grid.getSortControlByIndex(1)).toBeAttached();
  await grid.expectSort(1, 'none');

  await grid.sortBy(1);
  await grid.expectSort(1, 'ascending');

  await grid.sortBy(1);
  await grid.expectSort(1, 'descending');

  await grid.sortBy(1);
  await grid.expectSort(1, 'none');
});

test('sortClearable=false keeps the sort two-state', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_SORTABLE,
      imports: ['tableModule', 'template', 'tableSortableColumn'],
    },
    { inputs: { rows: TABLE_ROWS, sortClearable: false } }
  );

  const grid = table(page);
  await grid.expectSort(1, 'none');

  await grid.sortBy(1);
  await grid.expectSort(1, 'ascending');

  await grid.sortBy(1);
  await grid.expectSort(1, 'descending');

  await grid.sortBy(1);
  await grid.expectSort(1, 'ascending');
});

test('sortLocally=false drives sort but keeps the given row order', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_SORTABLE,
      imports: ['tableModule', 'template'],
    },
    { inputs: { rows: TABLE_ROWS, sortLocally: false } }
  );

  const grid = table(page);
  await grid.sortBy(1);
  await grid.sortBy(1);
  await grid.expectSort(1, 'descending');
  await expect(getBodyRows(page).first()).toContainText('Alice');
});

test('non-sortable header cells have no aria-sort', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_SORTABLE,
      imports: ['tableModule', 'template', 'tableSortableColumn'],
    },
    { inputs: { rows: TABLE_ROWS } }
  );

  // Only the single sortable column carries aria-sort.
  await expect(page.locator('th[aria-sort]')).toHaveCount(1);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    { inputs: { rows: TABLE_ROWS, selectionMode: 'multi' } }
  );
  await expectNoA11yViolations(page);
});

const LAZY_TABLE_TEMPLATE = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [paginator]="true"
    [dataSource]="inputs().dataSource"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

const LAZY_TABLE_TEMPLATE_SORT = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [paginator]="true"
    [dataSource]="inputs().dataSource"
    [sort]="inputs().sort"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

test('lazy pagination loads the first page from dataSource', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `async (req) => { (window.__lazyPages ??= []).push(req.pagination.page.current); return { rows: [{ id: 1 }, { id: 2 }], total: 100, hasMore: true }; }`
        ),
      },
    }
  );

  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator('td')).toHaveText('1');
  await expect(rows.nth(1).locator('td')).toHaveText('2');

  // The loader must have been called for the first page (zero-based).
  await expect
    .poll(async () => await page.evaluate(() => (window as any).__lazyPages ?? []))
    .toContain(0);
});

// A sort change invalidates the cache and refetches the current page.
test('sort change refetches the current lazy page with the new sort', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE_SORT,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        sort: null,
        // Records every request (page + sort) and returns different rows once
        // a sort is active, so we can prove the refetch actually took effect.
        dataSource: evalValue(
          `async (req) => {
            (window.__lazyCalls ??= []).push({ page: req.pagination.page.current, sort: req.sort });
            return req.sort
              ? { rows: [{ id: 99 }], total: 100, hasMore: true }
              : { rows: [{ id: 1 }, { id: 2 }], total: 100, hasMore: true };
          }`
        ),
      },
    }
  );

  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator('td')).toHaveText('1');

  const callCountBefore = await page.evaluate(
    () => ((window as any).__lazyCalls ?? []).length as number
  );

  // Flip the sort via the two-way-bound wrapper input.
  await handle.setInputs({ sort: { column: 'id', direction: 'desc' } });

  // (a) the loader is called AGAIN, with the new sort descriptor.
  await expect
    .poll(async () => await page.evaluate(() => ((window as any).__lazyCalls ?? []).length))
    .toBeGreaterThan(callCountBefore);
  const lastSort = await page.evaluate(() => {
    const calls = (window as any).__lazyCalls ?? [];
    return calls[calls.length - 1]?.sort;
  });
  expect(lastSort).toEqual({ column: 'id', direction: 'desc' });

  // (b) the table shows the refetched rows — not blank.
  await expect(rows).toHaveCount(1);
  await expect(rows.nth(0).locator('td')).toHaveText('99');
});

// Page navigation must not invalidate the cache — revisits serve from it.
test('navigating back to a loaded page hits the cache (no refetch)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `async (req) => { const p = req.pagination.page.current; (window.__lazyPages ??= []).push(p); return { rows: [{ id: p * 100 + 1 }], total: 100, hasMore: true }; }`
        ),
      },
    }
  );

  const rows = getBodyRows(page);
  await expect(rows.nth(0).locator('td')).toHaveText('1');

  // Go to page 2 (index 1), then back to page 1 (index 0).
  await page.getByRole('button', { name: '2', exact: true }).click();
  await expect(rows.nth(0).locator('td')).toHaveText('101');

  await page.getByRole('button', { name: '1', exact: true }).click();
  await expect(rows.nth(0).locator('td')).toHaveText('1');

  // Page 0 must have been fetched exactly once — the cache served the return trip.
  const pages = await page.evaluate(() => (window as any).__lazyPages ?? []);
  expect(pages.filter((p: number) => p === 0)).toHaveLength(1);
});

test('client-side mode shows skeleton rows while [loading] is set', async ({ page }) => {
  const { setInputs } = await loadComponent(
    page,
    { template: TABLE_TEMPLATE, imports: ['tableModule', 'template'] },
    { inputs: { rows: TABLE_ROWS, loading: true } }
  );

  const harness = table(page);
  await harness.expectLoading();
  await expect(page.locator('tbody tr[class*="skeleton-row"]')).toHaveCount(5);
  await expect(getBodyRows(page)).toHaveCount(0);

  await setInputs({ rows: TABLE_ROWS, loading: false });
  await expect(page.locator('tbody tr[class*="skeleton-row"]')).toHaveCount(0);
  await expect(getBodyRows(page)).toHaveCount(TABLE_ROWS.length);
  await harness.expectLoading(false);
});

// The loader is held open via a window-hung resolver so the pending state stays.
test('shows skeleton rows while the lazy page load is pending, then swaps to data', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `(req) => new Promise((resolve) => {
            (window.__resolveLazy = () => resolve({ rows: [{ id: 1 }, { id: 2 }], total: 100, hasMore: true }));
          })`
        ),
      },
    }
  );

  // No page-size is configured, so the paginator's default (first of
  // [5, 10, 25, 50]) applies — skeletonRows() falls back to that size.
  const skeletonRows = page.locator('tbody tr[class*="skeleton-row"]');
  await expect(skeletonRows).toHaveCount(5);
  for (const row of await skeletonRows.all()) {
    await expect(row).toHaveAttribute('aria-hidden', 'true');
    await expect(row).toHaveAttribute('role', 'row');
    await expect(row.locator('td[class*="skeleton-cell"]')).toHaveCount(1);
  }

  // Without [virtual] the ghost bar height falls back to line-height + padding, so it must be non-zero.
  const ghostBox = await skeletonRows.first().locator('td[class*="skeleton-cell"]').boundingBox();
  expect(ghostBox!.height).toBeGreaterThan(8);

  // Resolve the pending load — skeleton rows disappear, real data appears.
  await page.evaluate(() => (window as any).__resolveLazy());

  await expect(skeletonRows).toHaveCount(0);
  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).locator('td')).toHaveText('1');
});

// While the next page loads, the previous page's rows must be gone (only skeletons).
test('paginate mode clears stale rows while the next page is loading (no stale + skeleton overlap)', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `(req) => {
            const p = req.pagination.page.current;
            if (p === 0) {
              return Promise.resolve({ rows: [{ id: 1 }, { id: 2 }], total: 100, hasMore: true });
            }
            return new Promise((resolve) => {
              (window.__resolveLazyPage1 = () => resolve({ rows: [{ id: 101 }, { id: 102 }], total: 100, hasMore: true }));
            });
          }`
        ),
      },
    }
  );

  // `role="row"` is shared by data rows and skeleton rows (both host it),
  // so data rows are identified by excluding the skeleton-row class.
  const dataRows = page.locator('tbody tr[role="row"]:not([class*="skeleton-row"])');
  const skeletonRows = page.locator('tbody tr[class*="skeleton-row"]');
  await expect(dataRows).toHaveCount(2);
  await expect(dataRows.nth(0).locator('td')).toHaveText('1');

  // Navigate to page 2 (index 1) — its loader is pending.
  await page.getByRole('button', { name: '2', exact: true }).click();

  // While pending: skeleton rows are present AND the previous page's data
  // rows are gone (no stale rows stacked with skeletons) — only skeleton
  // rows render in tbody.
  await expect(skeletonRows).toHaveCount(5);
  await expect(dataRows).toHaveCount(0);

  // Resolve — page 1's rows appear, skeletons vanish.
  await page.evaluate(() => (window as any).__resolveLazyPage1());
  await expect(skeletonRows).toHaveCount(0);
  await expect(dataRows).toHaveCount(2);
  await expect(dataRows.nth(0).locator('td')).toHaveText('101');
});

const LAZY_TABLE_TEMPLATE_CUSTOM_ERROR = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [paginator]="true"
    [dataSource]="inputs().dataSource"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
    <ng-template #error let-ctx>
      <tr>
        <td colspan="1" data-testid="custom-error">
          Custom error: {{ ctx.error.message }}
          <button data-testid="custom-retry" (click)="ctx.retry()">Go</button>
        </td>
      </tr>
    </ng-template>
  </jig-table>
`;

// A rejecting dataSource renders an error row; Retry re-issues the loader.
test('shows an error row with a Retry button when the load rejects, and Retry re-issues the loader', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        // First call rejects; every call after that resolves — this lets a
        // single test prove both "error row appears" and "retry loads data".
        dataSource: evalValue(
          `(req) => {
            const n = ((window.__lazyCalls ??= []).push(req.pagination.page.current));
            if (n === 1) return Promise.reject(new Error('boom'));
            return Promise.resolve({ rows: [{ id: 1 }], total: 1, hasMore: false });
          }`
        ),
      },
    }
  );

  const errorRow = page.locator('tbody tr[class*="error-row"]');
  const retryButton = errorRow.getByRole('button', { name: 'Retry' });
  await expect(errorRow).toHaveCount(1);
  await expect(retryButton).toBeVisible();
  // No data rows are rendered while the table is in the error state.
  await expect(getBodyRows(page).filter({ hasNotText: 'Retry' })).toHaveCount(0);

  const callCount = () => page.evaluate(() => (window as any).__lazyCalls?.length ?? 0);
  await expect.poll(callCount).toBe(1);

  await retryButton.click();

  // Retry re-issued the loader (spy count increased)...
  await expect.poll(callCount).toBe(2);
  // ...and since the retried call resolves, the error row is gone and the
  // loaded row renders.
  await expect(errorRow).toHaveCount(0);
  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(1);
  await expect(rows.nth(0).locator('td')).toHaveText('1');
});

test('a custom #error template overrides the default row and receives { error, retry }', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE_CUSTOM_ERROR,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `(req) => {
            const n = ((window.__lazyCalls2 ??= []).push(req.pagination.page.current));
            if (n === 1) return Promise.reject(new Error('boom'));
            return Promise.resolve({ rows: [{ id: 1 }], total: 1, hasMore: false });
          }`
        ),
      },
    }
  );

  const customError = page.getByTestId('custom-error');
  await expect(customError).toBeVisible();
  await expect(customError).toContainText('Custom error: boom');
  // The default error row must not also render.
  await expect(page.locator('tbody tr[class*="error-row"]')).toHaveCount(0);

  const callCount = () => page.evaluate(() => (window as any).__lazyCalls2?.length ?? 0);
  await expect.poll(callCount).toBe(1);

  await page.getByTestId('custom-retry').click();

  // The custom template's `ctx.retry()` calls through to reload(), which
  // re-issues the loader.
  await expect.poll(callCount).toBe(2);
  await expect(customError).toHaveCount(0);
  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(1);
  await expect(rows.nth(0).locator('td')).toHaveText('1');
});

const INFINITE_TABLE_TEMPLATE = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [virtual]="true"
    [rowHeight]="40"
    [dataSource]="inputs().dataSource"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

// 50 rows, two windows of 25; hasMore flips false on the second.
test('scrolling to the end loads the next window and stops when hasMore is false', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: INFINITE_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `async (req) => {
            (window.__infCalls ??= []).push(req.pagination.page.current);
            const total = 50;
            const size = req.pagination.page.size;
            const start = req.pagination.page.current * size;
            const rows = Array.from(
              { length: Math.max(0, Math.min(size, total - start)) },
              (_, i) => ({ id: start + i + 1 })
            );
            return { rows, total, hasMore: start + rows.length < total };
          }`
        ),
      },
    }
  );

  const callCount = () => page.evaluate(() => ((window as any).__infCalls ?? []).length as number);
  const scrollContainer = page.locator('jig-table table');
  const scrollToBottom = () =>
    scrollContainer.evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });
  // Virtual keeps only a window in the DOM, so read counts off the lazy model.
  const lazyState = () =>
    page.evaluate(() => {
      const el = document.querySelector('jig-table');
      const comp = el && (window as any).ng.getComponent(el);
      // Poll may fire before the component mounts; return null so expect.poll retries.
      if (!comp?._lazyModel) return null;
      return { loaded: comp._lazyModel.loaded().length, hasMore: comp._lazyModel.hasMore() };
    });

  // The first window loads on its own (empty scroller reads zero distance).
  await expect.poll(callCount).toBe(1);
  const rows = getBodyRows(page);
  await expect(rows.first().locator('td')).toHaveText('1');
  await expect.poll(lazyState).toEqual({ loaded: 25, hasMore: true });

  // Scroll to the bottom: the second (final) window appends.
  await scrollToBottom();
  await expect.poll(callCount).toBeGreaterThanOrEqual(2);
  await expect.poll(lazyState).toEqual({ loaded: 50, hasMore: false });
  const requestedPages = await page.evaluate(() => (window as any).__infCalls);
  expect(requestedPages).toEqual([0, 1]);

  // hasMore is false now — a further scroll must not trigger a 3rd call.
  await scrollToBottom();
  await page.waitForTimeout(300);
  expect(await callCount()).toBe(2);
});

// 60 rows in windows of 25/25/10; verifies scrollHeight grows so deep scroll
// keeps reaching the threshold instead of stalling.
test('deep scroll advances through all 3 windows and reports correct scrollHeight', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: INFINITE_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        dataSource: evalValue(
          `async (req) => {
            (window.__infCalls ??= []).push(req.pagination.page.current);
            const total = 60;
            const size = req.pagination.page.size;
            const start = req.pagination.page.current * size;
            const rows = Array.from(
              { length: Math.max(0, Math.min(size, total - start)) },
              (_, i) => ({ id: start + i + 1 })
            );
            return { rows, total, hasMore: start + rows.length < total };
          }`
        ),
      },
    }
  );

  const callCount = () => page.evaluate(() => ((window as any).__infCalls ?? []).length as number);
  const scrollContainer = page.locator('jig-table table');
  const scrollToBottom = () =>
    scrollContainer.evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });
  const lazyState = () =>
    page.evaluate(() => {
      const el = document.querySelector('jig-table');
      const comp = el && (window as any).ng.getComponent(el);
      // Poll may fire before the component mounts; return null so expect.poll retries.
      if (!comp?._lazyModel) return null;
      return { loaded: comp._lazyModel.loaded().length, hasMore: comp._lazyModel.hasMore() };
    });

  // First window loads on its own.
  await expect.poll(callCount).toBe(1);
  await expect.poll(lazyState).toEqual({ loaded: 25, hasMore: true });

  // Second window.
  await scrollToBottom();
  await expect.poll(lazyState).toEqual({ loaded: 50, hasMore: true });

  // Third (final) window.
  await scrollToBottom();
  await expect.poll(lazyState).toEqual({ loaded: 60, hasMore: false });

  // All three pages requested exactly once, in order.
  const requestedPages = await page.evaluate(() => (window as any).__infCalls);
  expect(requestedPages).toEqual([0, 1, 2]);

  // 60 rows * 40px + 40px sticky header ≈ 2440px.
  const scrollHeight = await scrollContainer.evaluate(el => el.scrollHeight);
  expect(scrollHeight).toBeGreaterThanOrEqual(2440 - 80);
  expect(scrollHeight).toBeLessThanOrEqual(2440 + 80);
});

const INFINITE_TABLE_TEMPLATE_WITH_SELECTION = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [virtual]="true"
    [rowHeight]="40"
    [dataSource]="inputs().dataSource"
    [selectionMode]="inputs().selectionMode"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th jigTableSelectionColumn></th>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableSelectionColumn></td>
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

const LAZY_TABLE_TEMPLATE_WITH_SELECTION = `
  <jig-table
    #table
    style="height: 300px"
    [fieldId]="'id'"
    [paginator]="true"
    [dataSource]="inputs().dataSource"
    [selectionMode]="inputs().selectionMode"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th jigTableSelectionColumn></th>
        <th [jigTableTh]="table.column('id')">ID</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableSelectionColumn></td>
        <td jigTableTd>{{ row.data.id }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

// Infinite mode never loads the full set, so the header checkbox flips
// `selectAllMatching` instead of selecting loaded rows.
test('header checkbox toggles selectAllMatching instead of selecting loaded rows', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: INFINITE_TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: {
        selectionMode: 'multi',
        dataSource: evalValue(
          `async (req) => {
            const total = 30;
            const size = req.pagination.page.size;
            const start = req.pagination.page.current * size;
            const rows = Array.from(
              { length: Math.max(0, Math.min(size, total - start)) },
              (_, i) => ({ id: start + i + 1 })
            );
            return { rows, total, hasMore: start + rows.length < total };
          }`
        ),
      },
    }
  );

  const tableState = () =>
    page.evaluate(() => {
      const el = document.querySelector('jig-table');
      const comp = el && (window as any).ng.getComponent(el);
      // Poll may fire before the component mounts; return null so expect.poll retries.
      if (!comp?._lazyModel) return null;
      return {
        selectAllMatching: comp.selectAllMatching(),
        selection: comp.selection(),
        loaded: comp._lazyModel.loaded().length,
      };
    });

  // First window loads 25 of 30, so "loaded" vs "matching" is a real distinction.
  const rows = getBodyRows(page);
  await expect.poll(tableState).toEqual({ selectAllMatching: false, selection: [], loaded: 25 });

  // Header checkbox is the first jig-checkbox.
  const headerCheckbox = page.locator('jig-checkbox').first();
  await headerCheckbox.click();

  await expect.poll(tableState).toEqual({ selectAllMatching: true, selection: [], loaded: 25 });
  // Loaded rows must NOT have been individually selected.
  await expect(rows.first()).toHaveAttribute('aria-selected', 'false');

  await headerCheckbox.click();
  await expect.poll(tableState).toEqual({ selectAllMatching: false, selection: [], loaded: 25 });
});

// Pagination lazy mode: the header checkbox selects the current page and never
// touches `selectAllMatching`.
test('header checkbox still selects the current page, selectAllMatching stays false', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: LAZY_TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    {
      inputs: {
        selectionMode: 'multi',
        dataSource: evalValue(
          `async (req) => ({ rows: [{ id: 1 }, { id: 2 }], total: 100, hasMore: true })`
        ),
      },
    }
  );

  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(2);

  await page.locator('jig-checkbox').first().click();

  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');

  const selectAllMatching = await page.evaluate(() => {
    const comp = (window as any).ng.getComponent(document.querySelector('jig-table'));
    return comp.selectAllMatching();
  });
  expect(selectAllMatching).toBe(false);
});

const TALL_CELL_TABLE_TEMPLATE = `
  <jig-table
    #table
    style="height: 300px"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [virtual]="true"
    [rowHeight]="40"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th [jigTableTh]="table.column('name')">Name</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd><div style="height: 120px; width: 20px; background: red;"></div></td>
      </tr>
    </ng-template>
  </jig-table>
`;

// An over-tall cell must not grow its row track (which would desync the
// index-positioned virtual rows); it clips instead.
test('a cell taller than rowHeight does not grow its row track or desync following rows', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: TALL_CELL_TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: {
        rows: Array.from({ length: 60 }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}` })),
      },
    }
  );

  const rows = getBodyRows(page);
  await expect(rows.first()).toBeVisible();

  // Each row stays ~40px tall, not grown to the 120px cell child.
  const heights = await rows.evaluateAll(els =>
    els.map(el => Math.round(el.getBoundingClientRect().height))
  );
  for (const h of heights) {
    expect(h).toBeGreaterThanOrEqual(38);
    expect(h).toBeLessThanOrEqual(42);
  }

  // Consecutive visible rows are spaced by exactly rowHeight — no desync.
  const tops = await rows.evaluateAll(els =>
    els.map(el => Math.round(el.getBoundingClientRect().top))
  );
  const sorted = [...tops].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    expect(sorted[i]! - sorted[i - 1]!).toBe(40);
  }

  // The over-tall cell clips to its row box.
  const cellOverflow = await rows
    .first()
    .locator('td')
    .nth(1)
    .evaluate(el => getComputedStyle(el).overflow);
  expect(cellOverflow).toBe('hidden');
});

const A11Y_TEMPLATE = `
  <jig-table
    #table
    style="height: 400px"
    [label]="'Employees'"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [selectionMode]="inputs().selectionMode"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th [jigTableTh]="table.column('name')" [jigTableSortableColumn]>Name</th>
        <th [jigTableTh]="table.column('dept')">Dept</th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd>{{ row.data.name }}</td>
        <td jigTableTd>{{ row.data.dept }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;
const A11Y_IMPORTS: TemplateType['imports'] = ['tableModule', 'template', 'tableSortableColumn'];

test('the grid is the single tab stop and carries its name and counts', async ({ page }) => {
  await loadComponent(
    page,
    { template: A11Y_TEMPLATE, imports: A11Y_IMPORTS },
    { inputs: { rows: TABLE_ROWS, selectionMode: null } }
  );

  const grid = page.locator('table[role="grid"]');
  await expect(grid).toHaveAttribute('tabindex', '0');
  await expect(grid).toHaveAttribute('aria-label', 'Employees');
  await expect(grid).toHaveAttribute('aria-colcount', '3');
  // Header row included.
  await expect(grid).toHaveAttribute('aria-rowcount', String(TABLE_ROWS.length + 1));
  await expect(page.locator('jig-table')).not.toHaveAttribute('tabindex');

  const cells = getBodyRows(page).first().locator('td');
  await expect(cells.nth(0)).toHaveAttribute('aria-colindex', '1');
  await expect(cells.nth(2)).toHaveAttribute('aria-colindex', '3');
});

test('arrow keys move the current row without selection or row actions', async ({ page }) => {
  await loadComponent(
    page,
    { template: A11Y_TEMPLATE, imports: A11Y_IMPORTS },
    { inputs: { rows: TABLE_ROWS, selectionMode: null } }
  );

  const grid = page.locator('table[role="grid"]');
  const rows = getBodyRows(page);
  await grid.focus();

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(rows.nth(1)).toHaveClass(/focused-row/);

  // The current row is exposed to AT through aria-activedescendant.
  const activeId = await grid.getAttribute('aria-activedescendant');
  expect(activeId).toBeTruthy();
  await expect(rows.nth(1)).toHaveAttribute('id', activeId!);

  await page.keyboard.press('End');
  await expect(rows.nth(TABLE_ROWS.length - 1)).toHaveClass(/focused-row/);

  await page.keyboard.press('Home');
  await expect(rows.nth(0)).toHaveClass(/focused-row/);

  await page.keyboard.press('PageDown');
  await expect(rows.nth(TABLE_ROWS.length - 1)).toHaveClass(/focused-row/);
});

test('sortable headers sort from the keyboard', async ({ page }) => {
  await loadComponent(
    page,
    { template: A11Y_TEMPLATE, imports: A11Y_IMPORTS },
    { inputs: { rows: TABLE_ROWS, selectionMode: null } }
  );

  const nameHeader = page.locator('th[role="columnheader"]').nth(1);
  const sortButton = nameHeader.locator('[role="button"]');
  await sortButton.focus();

  await page.keyboard.press('Enter');
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
  await page.keyboard.press(' ');
  await expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
  await page.keyboard.press('Enter');
  await expect(nameHeader).toHaveAttribute('aria-sort', 'none');

  // Sorting from the header must not also move the current row.
  await expect(getBodyRows(page).first()).not.toHaveClass(/focused-row/);
});

test('custom header buttons stay outside the sort button', async ({ page }) => {
  const template = A11Y_TEMPLATE.replace(
    '[jigTableSortableColumn]>Name<',
    `[jigTableSortableColumn]>Name @if (inputs().rows.length) {
      <button type="button" data-testid="col-menu">Menu</button>
    }<`
  );
  await loadComponent(
    page,
    { template, imports: A11Y_IMPORTS },
    { inputs: { rows: TABLE_ROWS, selectionMode: null } }
  );

  const nameHeader = page.locator('th[role="columnheader"]').nth(1);
  const menuButton = nameHeader.getByTestId('col-menu');
  await expect(menuButton).toBeVisible();
  await expect(nameHeader.locator('[role="button"] [data-testid="col-menu"]')).toHaveCount(0);

  await menuButton.click();
  await expect(nameHeader).toHaveAttribute('aria-sort', 'none');

  await nameHeader.locator('[role="button"]').click();
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
});

test('Space toggles the current row and row checkboxes stay out of the tab order', async ({
  page,
}) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    { inputs: { rows: TABLE_ROWS, selectionMode: 'multi' } }
  );

  const rows = getBodyRows(page);
  await page.locator('table[role="grid"]').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'true');

  const tabIndexes = await page
    .locator('tbody input[type="checkbox"]')
    .evaluateAll(els => els.map(el => el.getAttribute('tabindex')));
  expect(tabIndexes.length).toBe(TABLE_ROWS.length);
  expect(tabIndexes.every(t => t === '-1')).toBe(true);
  // The header select-all checkbox keeps its tab stop.
  await expect(page.locator('thead input[type="checkbox"]')).not.toHaveAttribute('tabindex');
});

test('no axe violations with selection, sorting and a named grid', async ({ page }) => {
  await loadComponent(
    page,
    { template: A11Y_TEMPLATE, imports: A11Y_IMPORTS },
    { inputs: { rows: TABLE_ROWS, selectionMode: 'multi' } }
  );

  await expect(getBodyRows(page)).toHaveCount(TABLE_ROWS.length);
  await expectNoA11yViolations(page);
});

const SCROLL_ROWS = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  name: `Row ${i + 1}`,
  dept: 'D',
}));

function scrollTemplate(virtual: boolean) {
  return `
    <jig-table
      #table
      style="height: 300px"
      [label]="'Rows'"
      [rows]="inputs().rows"
      [fieldId]="'id'"
      [virtual]="${virtual}"
      ${virtual ? '[rowHeight]="40"' : ''}
    >
      <ng-template #header>
        <tr jigTableHeadTr>
          <th [jigTableTh]="table.column('id')">ID</th>
          <th [jigTableTh]="table.column('name')">Name</th>
        </tr>
      </ng-template>
      <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
        <tr [jigTableBodyTr]="row">
          <td jigTableTd>{{ row.data.id }}</td>
          <td jigTableTd>{{ row.data.name }}</td>
        </tr>
      </ng-template>
    </jig-table>
  `;
}

/** Geometry of the current row against the scrollable band below the sticky header. */
async function currentRowBox(page: import('@playwright/test').Page) {
  return await page.evaluate(() => {
    const grid = document.querySelector('table[role="grid"]') as HTMLElement;
    const head = document.querySelector('thead') as HTMLElement;
    const id = grid.getAttribute('aria-activedescendant');
    const row = id ? document.getElementById(id) : null;
    if (!row) return null;
    const origin = grid.getBoundingClientRect().top + grid.clientTop;
    const rowRect = row.getBoundingClientRect();
    return {
      id,
      top: rowRect.top - origin,
      bottom: rowRect.bottom - origin,
      bandTop: head.getBoundingClientRect().bottom - origin,
      bandBottom: grid.clientHeight,
    };
  });
}

for (const virtual of [false, true]) {
  test(`arrow keys keep the current row fully visible (virtual=${virtual})`, async ({ page }) => {
    await loadComponent(
      page,
      { template: scrollTemplate(virtual), imports: ['tableModule', 'template'] },
      { inputs: { rows: SCROLL_ROWS } }
    );
    await expect(getBodyRows(page).first()).toBeVisible();
    await page.locator('table[role="grid"]').focus();

    // Walking down past the fold must not leave the row clipped by the bottom edge.
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowDown');
    }
    await expect(async () => {
      const box = await currentRowBox(page);
      expect(box).not.toBeNull();
      expect(box!.bottom).toBeLessThanOrEqual(box!.bandBottom + 1);
      expect(box!.top).toBeGreaterThanOrEqual(box!.bandTop - 1);
    }).toPass();

    // Walking back up must not park the row behind the sticky header.
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('ArrowUp');
    }
    await expect(async () => {
      const box = await currentRowBox(page);
      expect(box!.top).toBeGreaterThanOrEqual(box!.bandTop - 1);
      expect(box!.bottom).toBeLessThanOrEqual(box!.bandBottom + 1);
    }).toPass();

    // End/Home are the explicit start/end alignments.
    await page.keyboard.press('End');
    await expect(async () => {
      const box = await currentRowBox(page);
      expect(box!.bottom).toBeLessThanOrEqual(box!.bandBottom + 1);
      expect(box!.top).toBeGreaterThanOrEqual(box!.bandTop - 1);
    }).toPass();

    await page.keyboard.press('Home');
    await expect(async () => {
      const box = await currentRowBox(page);
      expect(box!.top).toBeGreaterThanOrEqual(box!.bandTop - 1);
    }).toPass();
  });
}

test('visual', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_SELECTION,
      imports: ['tableModule', 'template', 'tableSelectionColumn'],
    },
    { inputs: { rows: TABLE_ROWS, selectionMode: 'multi' } }
  );

  const rows = getBodyRows(page);
  await expect(rows).toHaveCount(TABLE_ROWS.length);

  await test.step('default', async () => {
    await expectScreenshot(page, testInfo, 'default');
  });

  await test.step('row selected', async () => {
    await rows.nth(1).click();
    await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expectScreenshot(page, testInfo, 'selected');
  });
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, selectionMode: 'single' },
    }
  );
  await expectScreenshot(page, testInfo);
});

const TABLE_TEMPLATE_WITH_FILTERS = `
  <jig-table
    #table
    style="height: 400px"
    [rows]="inputs().rows"
    [fieldId]="'id'"
    [filters]="inputs().filters"
    [filterLocally]="inputs().filterLocally"
  >
    <ng-template #header>
      <tr jigTableHeadTr>
        <th [jigTableTh]="table.column('id')">ID</th>
        <th
          [jigTableTh]="table.column('dept')"
          [jigTableFilterableColumn]
          [jigTableFilterableColumnType]="'string'"
        >
          Dept
        </th>
      </tr>
    </ng-template>
    <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
      <tr [jigTableBodyTr]="row">
        <td jigTableTd>{{ row.data.id }}</td>
        <td jigTableTd>{{ row.data.dept }}</td>
      </tr>
    </ng-template>
  </jig-table>
`;

const DEPT_FILTER = {
  dept: {
    dataType: 'string',
    matchMode: 'all',
    conditions: [{ operator: 'isEqual', rawValue: 'Design' }],
  },
};

test('filters rows client-side by default', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_FILTERS,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, filters: DEPT_FILTER, filterLocally: true },
    }
  );

  await expect(getBodyRows(page)).toHaveCount(2);
});

test('leaves rows untouched when filterLocally is false', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: TABLE_TEMPLATE_WITH_FILTERS,
      imports: ['tableModule', 'template'],
    },
    {
      inputs: { rows: TABLE_ROWS, filters: DEPT_FILTER, filterLocally: false },
    }
  );

  await expect(getBodyRows(page)).toHaveCount(TABLE_ROWS.length);
});

test('persists state to storage across reloads', async ({ page }) => {
  const key = 'table-e2e-storage';
  const component = {
    template: `
      <jig-table
        #table
        style="height: 400px"
        [rows]="inputs().rows"
        [fieldId]="'id'"
        [resizable]="true"
        [selectionMode]="'single'"
        [storage]="inputs().storage"
      >
        <ng-template #header>
          <tr jigTableHeadTr>
            <th [jigTableTh]="table.column('id')">ID</th>
            <th [jigTableTh]="table.column('name')" [jigTableSortableColumn]>Name</th>
            <th [jigTableTh]="table.column('dept')">Dept</th>
          </tr>
        </ng-template>
        <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
          <tr [jigTableBodyTr]="row">
            <td jigTableTd>{{ row.data.id }}</td>
            <td jigTableTd>{{ row.data.name }}</td>
            <td jigTableTd>{{ row.data.dept }}</td>
          </tr>
        </ng-template>
      </jig-table>
    `,
    imports: ['tableModule', 'template', 'tableSortableColumn'],
  } satisfies TemplateType;
  const io = { inputs: { rows: TABLE_ROWS, storage: { key, kind: 'localstorage' } } };

  // Clear the key once, before the app bootstraps, so the first mount starts
  // unsorted regardless of any pre-existing storage (the flag keeps the
  // remount navigation from wiping the state we just persisted).
  await page.addInitScript(k => {
    const flag = `__jig_cleared_${k}`;
    if (!sessionStorage.getItem(flag)) {
      localStorage.removeItem(k);
      sessionStorage.setItem(flag, '1');
    }
  }, key);

  await loadComponent(page, component, io);

  const grid = table(page);
  await grid.sortBy(1);
  await grid.expectSort(1, 'ascending');
  await grid.rows.nth(1).click();
  await grid.expectSelected(1);
  const initialWidth = await grid.columnWidth(0);
  await grid.resizeColumn(0, 60);
  await expect.poll(() => grid.columnWidth(0)).toBeGreaterThan(initialWidth + 50);
  const width = await grid.columnWidth(0);

  // Wait for the state to be flushed to storage before remounting.
  await expect
    .poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? '{}'), key))
    .toMatchObject({
      sort: { direction: 'asc' },
      selection: [2],
      columnSizes: { id: expect.any(String) },
    });

  // Re-mount (fresh navigation; localStorage persists across it).
  await loadComponent(page, component, io);
  const grid2 = table(page);
  await grid2.expectSort(1, 'ascending');
  await grid2.expectSelected(1);
  expect(Math.abs((await grid2.columnWidth(0)) - width)).toBeLessThan(2);
});

test('a column filter can require apply and a single condition', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-table #table style="height: 400px" [rows]="inputs().rows" [fieldId]="'id'">
          <ng-template #header>
            <tr jigTableHeadTr>
              <th [jigTableTh]="table.column('id')">ID</th>
              <th
                [jigTableTh]="table.column('dept')"
                [jigTableFilterableColumn]
                [jigTableFilterableColumnType]="'string'"
                [jigTableFilterableColumnAutoApply]="false"
                [jigTableFilterableColumnAllowMultiple]="false"
              >
                Dept
              </th>
            </tr>
          </ng-template>
          <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
            <tr [jigTableBodyTr]="row">
              <td jigTableTd>{{ row.data.id }}</td>
              <td jigTableTd>{{ row.data.dept }}</td>
            </tr>
          </ng-template>
        </jig-table>
      `,
      imports: ['tableModule', 'template'],
    },
    { inputs: { rows: TABLE_ROWS } }
  );

  await table(page).headerCells.nth(1).locator('jig-action-button').click();
  const filter = new JigFilterFieldHarness(page.locator('jig-filter-field'));
  await expect(filter.applyButton()).toBeVisible();
  await expect(filter.addConditionButton()).toHaveCount(0);

  await filter.getValueInputByIndex(0).fill('Design');
  await expect(getBodyRows(page)).toHaveCount(TABLE_ROWS.length);
  await filter.applyButton().click();
  await expect(getBodyRows(page)).toHaveCount(2);
});

test('a column filter can be replaced by a custom template', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-table
          #table
          style="height: 400px"
          [rows]="inputs().rows"
          [fieldId]="'id'"
        >
          <ng-template #header>
            <ng-template
              #deptFilter
              let-setValue="setValue"
              [jigTemplate]="deptColumn.templateTypes.filter"
            >
              <button
                type="button"
                data-testid="design-only"
                (click)="
                  setValue({
                    dataType: 'string',
                    matchMode: 'all',
                    conditions: [{ operator: 'isEqual', rawValue: 'Design' }]
                  })
                "
              >
                Design only
              </button>
            </ng-template>
            <tr jigTableHeadTr>
              <th [jigTableTh]="table.column('id')">ID</th>
              <th
                #deptColumn="jigTableFilterableColumn"
                [jigTableTh]="table.column('dept')"
                [jigTableFilterableColumn]
                [jigTableFilterableColumnType]="'string'"
                [jigTableFilterableColumnTemplate]="deptFilter"
              >
                Dept
              </th>
            </tr>
          </ng-template>
          <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
            <tr [jigTableBodyTr]="row">
              <td jigTableTd>{{ row.data.id }}</td>
              <td jigTableTd>{{ row.data.dept }}</td>
            </tr>
          </ng-template>
        </jig-table>
      `,
      imports: ['tableModule', 'template', 'tableFilterableColumn'],
    },
    {
      inputs: {
        rows: [
          { id: 1, dept: 'Design' },
          { id: 2, dept: 'Engineering' },
          { id: 3, dept: 'Design' },
        ],
      },
    }
  );

  const table = new JigTableHarness(page.locator('jig-table'));
  await expect(getBodyRows(page)).toHaveCount(3);

  await table.headerCells.nth(1).locator('jig-action-button').click();
  // The built-in operator select is gone; the custom editor is what opened.
  await expect(page.getByTestId('design-only')).toBeVisible();

  await page.getByTestId('design-only').click();
  await expect(getBodyRows(page)).toHaveCount(2);
});

test('cells and header cells added by @if keep their DOM column', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-table #table style="height: 400px" [rows]="inputs().rows" [fieldId]="'id'">
          <ng-template #header>
            <tr jigTableHeadTr>
              <th [jigTableTh]="table.column('id')">ID</th>
              @if (inputs().wide) {
                <th [jigTableTh]="table.column('name')">Name</th>
              }
              <th [jigTableTh]="table.column('dept')">Dept</th>
            </tr>
          </ng-template>
          <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
            <tr [jigTableBodyTr]="row">
              <td jigTableTd>{{ row.data.id }}</td>
              @if (inputs().wide) {
                <td jigTableTd>{{ row.data.name }}</td>
              }
              <td jigTableTd>{{ row.data.dept }}</td>
            </tr>
          </ng-template>
        </jig-table>
      `,
      imports: ['tableModule', 'template'],
    },
    { inputs: { rows: TABLE_ROWS.slice(0, 1), wide: false } }
  );

  const t = table(page);
  await expect(t.headerCells.filter({ hasText: 'Dept' })).toHaveAttribute('aria-colindex', '2');
  await expect(page.getByRole('gridcell', { name: 'Engineering' })).toHaveAttribute(
    'aria-colindex',
    '2'
  );

  await handle.setInputs({ wide: true });
  await expect(t.headerCells.filter({ hasText: 'Name' })).toHaveAttribute('aria-colindex', '2');
  await expect(t.headerCells.filter({ hasText: 'Dept' })).toHaveAttribute('aria-colindex', '3');
  await expect(page.getByRole('gridcell', { name: 'Alice' })).toHaveAttribute('aria-colindex', '2');
  await expect(page.getByRole('gridcell', { name: 'Engineering' })).toHaveAttribute(
    'aria-colindex',
    '3'
  );

  await handle.setInputs({ wide: false });
  await expect(page.getByRole('gridcell', { name: 'Engineering' })).toHaveAttribute(
    'aria-colindex',
    '2'
  );
});

/** A table whose name column takes extra attributes, for column options and sorting. */
function columnTemplate(attrs: { table?: string; name?: string }): TemplateType {
  return {
    template: `
      <jig-table #table fieldId="id" style="height: 400px" [rows]="inputs().rows" ${attrs.table ?? ''}>
        <ng-template #header>
          <tr jigTableHeadTr>
            <th [jigTableTh]="table.column('name')" ${attrs.name ?? ''}>Name</th>
          </tr>
        </ng-template>
        <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
          <tr [jigTableBodyTr]="row"><td jigTableTd>{{ row.data.name }}</td></tr>
        </ng-template>
      </jig-table>`,
    imports: ['tableModule', 'template'],
  };
}

test('striped gives every other row its own background', async ({ page }) => {
  await loadComponent(page, columnTemplate({ table: 'striped' }), { inputs: { rows: TABLE_ROWS } });
  const background = (index: number) =>
    table(page)
      .getRowByIndex(index)
      .locator('td')
      .evaluate(cell => getComputedStyle(cell).backgroundColor);
  await expect(getBodyRows(page)).toHaveCount(5);
  expect(await background(0)).not.toBe(await background(1));
  expect(await background(0)).toBe(await background(2));
});

test('sortComparator replaces the default order', async ({ page }) => {
  await loadComponent(
    page,
    columnTemplate({
      table: '[sortComparator]="inputs().compare"',
      name: 'jigTableSortableColumn',
    }),
    {
      inputs: {
        rows: ['ccc', 'a', 'bb'].map((name, id) => ({ id, name })),
        compare: evalValue(
          '(a, b, sort) => (b.name.length - a.name.length) * (sort.direction === "asc" ? 1 : -1)'
        ),
      },
    }
  );
  await table(page).sortBy(0);
  await expect(getBodyRows(page)).toHaveText(['ccc', 'bb', 'a']);
  await table(page).sortBy(0);
  await expect(getBodyRows(page)).toHaveText(['a', 'bb', 'ccc']);
});

test('filterable column: operators, defaultOperator and label', async ({ page }) => {
  await loadComponent(
    page,
    columnTemplate({
      name: `jigTableFilterableColumn jigTableFilterableColumnType="string"
        [jigTableFilterableColumnOperators]="['startsWith', 'endsWith']"
        jigTableFilterableColumnDefaultOperator="endsWith"
        jigTableFilterableColumnLabel="Filter by name"`,
    }),
    { inputs: { rows: TABLE_ROWS } }
  );
  await page.getByRole('button', { name: 'Filter by name' }).click();

  const filter = table(page).getColumnFilterByIndex(0);
  const operator = filter.getOperatorSelectByIndex(0);
  await operator.expectSelectedItemText('Ends with');
  await operator.open();
  await expect(operator.dropdown.listBox.item).toHaveText(['Starts with', 'Ends with']);
  await operator.clickItemByText('Ends with');

  await filter.getValueInputByIndex(0).fill('e');
  await expect(getBodyRows(page)).toHaveText(['Alice', 'Dave', 'Eve']);
});

test('filterable column: items replace the options derived from the rows', async ({ page }) => {
  await loadComponent(
    page,
    columnTemplate({
      name: `jigTableFilterableColumn jigTableFilterableColumnType="list"
        [jigTableFilterableColumnItems]="[{ label: 'Her', value: 'Alice' }, 'Bob']"`,
    }),
    { inputs: { rows: TABLE_ROWS } }
  );
  await table(page).getHeaderCellByIndex(0).getByRole('button').click();

  const value = table(page).getColumnFilterByIndex(0).getValueSelectByIndex(0);
  await value.open();
  await expect(value.dropdown.listBox.item).toHaveText(['Her', 'Bob']);
  await value.clickItemByText('Her', false);
  await expect(getBodyRows(page)).toHaveText(['Alice']);
});

test('labelledBy names the grid, virtualPadding adds rows around the viewport', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    columnTemplate({
      table: 'labelledBy="title" virtual [rowHeight]="40" [virtualPadding]="inputs().padding"',
    }),
    {
      inputs: {
        rows: Array.from({ length: 200 }, (_, id) => ({ id, name: `Row ${id}` })),
        padding: 0,
      },
    }
  );
  await expect(page.getByRole('grid')).toHaveAttribute('aria-labelledby', 'title');
  await expect(getBodyRows(page).first()).toBeVisible();
  const rows = await getBodyRows(page).count();
  await handle.setInputs({ padding: 10 });
  await expect.poll(() => getBodyRows(page).count()).toBeGreaterThanOrEqual(rows + 10);
});
