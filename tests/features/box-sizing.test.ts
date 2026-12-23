import test, { expect, type Page } from '@playwright/test';

import { exampleData } from '../helper/data';
import { loadComponent } from '../helper/load-component';

import type { InputsType, TemplateType } from '../../apps/test-wrapper/src/app/window.js';

type Case = TemplateType & { inputs?: InputsType; open?: string };

const ITEMS = ['Alpha', 'Bravo', 'Charlie'];
const PADDED = 'width: 100px; padding: 10px; border: 1px solid';

const CASES: Record<string, Case> = {
  inputs: {
    template: `
      <input jigInput style="width: 100%" />
      <jig-input-field [label]="'Name'"><input jigInput /></jig-input-field>
      <jig-input-field><input type="number" jigNumberInput /></jig-input-field>
      <jig-input-field><jig-tag-input [value]="inputs().items" /></jig-input-field>
      <label><jig-switch /> A</label>
      <label><jig-checkbox /> B</label>
      <jig-slider [value]="40" />
      <jig-otp />
      <jig-select-button [options]="inputs().items" />
      <button jigButton>Save</button>
      <jig-list-box [items]="inputs().groups" style="height: 200px" />`,
    imports: [
      'input',
      'inputField',
      'numberInput',
      'tagInput',
      'switch',
      'checkbox',
      'slider',
      'otp',
      'selectButton',
      'button',
      'listBox',
    ],
    inputs: { items: ITEMS, groups: exampleData.items.groupedPreformatted },
  },
  pickers: {
    template: `
      <jig-calendar [inline]="true" [showTime]="true" />
      <jig-color-picker [inline]="true" value="#ff0000" />
      <jig-recurrence-input [inline]="true" />`,
    imports: ['calendar', 'colorPicker', 'recurrenceInput'],
  },
  data: {
    template: `
      <jig-tree [items]="inputs().groups" style="height: 200px" />
      <jig-board [columns]="inputs().columns" [cards]="inputs().cards" style="height: 200px" />
      <jig-avatar label="AB" />
      <jig-chip [closable]="true">Chip</jig-chip>
      <jig-paginator [totalItems]="100" />
      <jig-table #table [rows]="inputs().cards" [fieldId]="'id'" style="height: 200px">
        <ng-template #header>
          <tr jigTableHeadTr><th [jigTableTh]="table.column('title')">Title</th></tr>
        </ng-template>
        <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
          <tr [jigTableBodyTr]="row"><td jigTableTd>{{ row.data.title }}</td></tr>
        </ng-template>
      </jig-table>`,
    imports: ['tree', 'board', 'avatar', 'chip', 'paginator', 'tableModule', 'template'],
    inputs: {
      groups: exampleData.items.groupedPreformatted,
      columns: [{ id: 'todo', title: 'To do' }],
      cards: [{ id: 'a', columnId: 'todo', title: 'Write spec' }],
    },
  },
  containers: {
    template: `
      <jig-tabs activeTab="one">
        <jig-tab tabId="one">
          <ng-template #header>One</ng-template>
          <ng-template #content>First</ng-template>
        </jig-tab>
      </jig-tabs>
      <jig-stepper [active]="0">
        <jig-step label="One"><ng-template #content>First</ng-template></jig-step>
        <jig-step label="Two"><ng-template #content>Second</ng-template></jig-step>
      </jig-stepper>
      <jig-accordion [expandedPanels]="['one']">
        <jig-accordion-panel panelId="one" header="One">
          <ng-template #content>First</ng-template>
        </jig-accordion-panel>
      </jig-accordion>
      <jig-toolbar><button jigButton>Save</button></jig-toolbar>
      <jig-message>Saved</jig-message>
      <jig-menu [items]="inputs().menu" />`,
    imports: [
      'tabs',
      'tab',
      'stepper',
      'step',
      'accordion',
      'accordionPanel',
      'toolbar',
      'button',
      'message',
      'menu',
    ],
    inputs: { menu: [{ kind: 'item', id: 'a', label: 'Item' }] },
  },
  filters: {
    template: `
      <jig-filter-builder mode="inline" [data]="inputs().rows" [properties]="inputs().properties" />
      <jig-filter-field [data]="inputs().items" dataType="string" />`,
    imports: ['filterBuilder', 'filterField'],
    inputs: {
      items: ITEMS,
      rows: [{ name: 'Alice' }],
      properties: [{ key: 'name', label: 'Name', dataType: 'string' }],
    },
  },
  'editor and planner': {
    template: `
      <jig-editor label="Notes" value="<p>Text</p>" />
      <jig-planner-header [planner]="planner" />
      <jig-planner #planner timeZone="UTC" locale="en-US" [items]="[]" style="height: 400px" />`,
    imports: ['editor', 'planner', 'plannerHeader'],
  },
  command: {
    template: `<jig-command [items]="inputs().commands" [open]="true" />`,
    imports: ['command'],
    inputs: {
      commands: [{ id: 'go', label: 'Go to', children: [{ id: 'home', label: 'Home' }] }],
    },
  },
  dialog: {
    template: `<jig-dialog title="Title" [open]="true">Content</jig-dialog>`,
    imports: ['dialog'],
  },
  drawer: {
    template: `<jig-drawer header="Filters" [open]="true">Content</jig-drawer>`,
    imports: ['drawer'],
  },
  'select list': {
    template: `<jig-input-field><jig-select [options]="inputs().items" /></jig-input-field>`,
    imports: ['inputField', 'select'],
    inputs: { items: ITEMS },
    open: 'jig-select [role=combobox]',
  },
  toast: {
    template: `<toast-trigger [options]="{ header: 'Saved', autoHide: false }" />`,
    imports: ['toastTrigger'],
    open: '[data-testid=show-toast]',
  },
  snackbar: {
    template: `<snackbar-trigger />`,
    imports: ['snackbarTrigger'],
    open: '[data-testid=show-snackbar]',
  },
};

/** Sizes of all elements that carry a jig class, in document order. */
function jigSizes(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[class*="jig-"]')]
      .filter(el => el.getClientRects().length)
      .map(el => {
        const { width, height } = el.getBoundingClientRect();
        return `${el.className}: ${width.toFixed(1)}x${height.toFixed(1)}`;
      })
  );
}

async function removeReset(page: Page) {
  await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      const index = [...sheet.cssRules].findIndex(
        rule => rule instanceof CSSStyleRule && rule.selectorText.startsWith('*')
      );
      if (index >= 0) sheet.deleteRule(index);
    }
  });
  await expect(page.locator('body')).toHaveCSS('box-sizing', 'content-box');
}

for (const [name, { template, imports, inputs, open }] of Object.entries(CASES)) {
  test(`keeps its size without a global border-box reset: ${name}`, async ({ page }) => {
    await loadComponent(
      page,
      { template: `<div style="width: 320px">${template}</div>`, imports },
      { inputs: inputs ?? {} }
    );
    if (open) {
      await page.locator(open).click();
      await expect(page.locator('[popover]:popover-open').first()).toBeVisible();
    }
    await expect
      .poll(async () => {
        const before = await jigSizes(page);
        await page.waitForTimeout(100);
        return before.length > 1 && before.join() === (await jigSizes(page)).join();
      })
      .toBe(true);

    const withReset = await jigSizes(page);
    await removeReset(page);
    expect(await jigSizes(page)).toEqual(withReset);
  });
}

test("leaves the app's own elements alone", async ({ page }) => {
  await loadComponent(page, {
    template: `
      <div id="tooltip" style="${PADDED}" jigTooltip="Hint">A</div>
      <div id="movable" style="${PADDED}" jigMovable>B</div>
      <jig-dialog title="Title" [open]="true"><div id="content" style="${PADDED}">C</div></jig-dialog>`,
    imports: ['tooltip', 'movable', 'dialog'],
  });
  await removeReset(page);

  for (const id of ['tooltip', 'movable', 'content']) {
    await expect(page.locator(`#${id}`)).toHaveCSS('box-sizing', 'content-box');
  }
});
