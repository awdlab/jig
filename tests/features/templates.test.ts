import { JigFilterBarHarness, JigToolbarHarness } from '@awdlab/jig-playwright';

import { evalValue, loadComponent } from '../helper/load-component';
import test, { expect, type Page } from '../helper/test';
import type { TemplateType } from '../../apps/test-wrapper/src/app/window.js';

type TemplateCase = {
  imports: TemplateType['imports'];
  /** The template inputs; `templateItem` can also be projected as `<ng-template #item>`. */
  templates: string[];
  /** Renders the control so that all `templates` show, given its template inputs and content. */
  render: (bind: string, content: string) => string;
  inputs?: Record<string, unknown>;
  /** Brings templates on screen that need an interaction first. */
  before?: (page: Page) => Promise<void>;
};

const LETTERS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
const ACTIONS = LETTERS.map(label => ({ id: label, label }));
const GROUPS = [
  { label: 'Letters', value: 'letters', items: LETTERS.map(label => ({ label, value: label })) },
];

function renderToolbar(bind: string, content: string) {
  const items = LETTERS.map(
    label => `<ng-template #item><button jigButton>${label}</button></ng-template>`
  );
  return `
    <jig-toolbar overflow="popover" style="width: 160px" ${bind}>
      ${content}
      <jig-toolbar-region placement="start">${items.join('')}</jig-toolbar-region>
    </jig-toolbar>`;
}

const CASES: Record<string, TemplateCase> = {
  'accordion-panel': {
    imports: ['accordion', 'accordionPanel'],
    templates: ['templateHeader', 'templateContent'],
    render: (bind, content) => `
      <jig-accordion [expandedPanels]="['a']">
        <jig-accordion-panel panelId="a" ${bind}>${content}</jig-accordion-panel>
      </jig-accordion>`,
  },
  board: {
    imports: ['board'],
    templates: ['templateCard', 'templateColumnHeader', 'templateColumnFooter'],
    render: (bind, content) => `
      <jig-board [columns]="inputs().columns" [cards]="inputs().cards" ${bind}>${content}</jig-board>`,
    inputs: {
      columns: [{ id: 'todo', title: 'To do' }],
      cards: [{ id: 'one', columnId: 'todo', title: 'One' }],
    },
  },
  breadcrumb: {
    imports: ['breadcrumb'],
    templates: ['templateItem', 'templateSeparator', 'templateOverflow'],
    render: (bind, content) => `
      <jig-breadcrumb style="width: 450px" [items]="inputs().items" ${bind}>${content}</jig-breadcrumb>`,
    inputs: { items: ACTIONS },
  },
  calendar: {
    imports: ['calendar'],
    templates: ['templateDay', 'templateWeekDay', 'templateMonth', 'templateYear', 'templateTime'],
    render: (bind, content) =>
      `<jig-calendar [inline]="true" [showTime]="true" ${bind}>${content}</jig-calendar>`,
  },
  command: {
    imports: ['command'],
    templates: ['templateItem', 'templateGroup'],
    render: (bind, content) =>
      `<jig-command [open]="true" [items]="inputs().items" ${bind}>${content}</jig-command>`,
    inputs: { items: [{ id: 'letters', label: 'Letters', children: ACTIONS }] },
  },
  'command without results': {
    imports: ['command'],
    templates: ['templateEmpty'],
    render: (bind, content) =>
      `<jig-command [open]="true" [items]="[]" ${bind}>${content}</jig-command>`,
  },
  dialog: {
    imports: ['dialog'],
    templates: ['templateHeader', 'templateFooter'],
    render: (bind, content) => `<jig-dialog [open]="true" ${bind}>${content}</jig-dialog>`,
  },
  drawer: {
    imports: ['drawer'],
    templates: ['templateHeader', 'templateFooter'],
    render: (bind, content) => `<jig-drawer [open]="true" ${bind}>${content}</jig-drawer>`,
  },
  'dropdown-list': {
    imports: ['dropdownList'],
    templates: ['templateItem', 'templateGroup'],
    render: (bind, content) => `
      <button #anchor type="button">Anchor</button>
      <jig-dropdown-list [open]="true" [anchor]="anchor" [items]="inputs().items" ${bind}>
        ${content}
      </jig-dropdown-list>`,
    inputs: { items: GROUPS },
  },
  'dropdown-list without items': {
    imports: ['dropdownList'],
    templates: ['templateEmpty'],
    render: (bind, content) => `
      <button #anchor type="button">Anchor</button>
      <jig-dropdown-list [open]="true" [anchor]="anchor" [items]="[]" ${bind}>
        ${content}
      </jig-dropdown-list>`,
  },
  'edit-inplace display': {
    imports: ['editInplace'],
    templates: ['templateDisplay'],
    render: (bind, content) => `<jig-edit-inplace ${bind}>${content}</jig-edit-inplace>`,
  },
  'edit-inplace edit': {
    imports: ['editInplace'],
    templates: ['templateEdit'],
    render: (bind, content) => `
      <jig-edit-inplace [editVisible]="true" ${bind}>${content}</jig-edit-inplace>`,
  },
  editor: {
    imports: ['editor'],
    templates: ['templateToolbar', 'templateFooter'],
    render: (bind, content) => `<jig-editor label="Notes" ${bind}>${content}</jig-editor>`,
  },
  'filter-bar': {
    imports: ['filterBar'],
    templates: ['templateFilter'],
    render: (bind, content) => `
      <jig-filter-bar [properties]="inputs().properties" ${bind}>${content}</jig-filter-bar>`,
    inputs: { properties: [{ key: 'name', label: 'Name', dataType: 'string' }] },
    before: page => new JigFilterBarHarness(page.locator('jig-filter-bar')).filterTrigger().click(),
  },
  'filter-builder': {
    imports: ['filterBuilder'],
    templates: ['templateFilter'],
    render: (bind, content) => `
      <jig-filter-builder mode="inline" [properties]="inputs().properties" ${bind}>
        ${content}
      </jig-filter-builder>`,
    inputs: { properties: [{ key: 'name', label: 'Name', dataType: 'string' }] },
  },
  'filter-field': {
    imports: ['filterField'],
    templates: ['templateFilter'],
    render: (bind, content) =>
      `<jig-filter-field mode="inline" ${bind}>${content}</jig-filter-field>`,
  },
  'inplace display': {
    imports: ['inplace'],
    templates: ['templateDisplay'],
    render: (bind, content) => `<jig-inplace ${bind}>${content}</jig-inplace>`,
  },
  'inplace content': {
    imports: ['inplace'],
    templates: ['templateContent'],
    render: (bind, content) =>
      `<jig-inplace [contentVisible]="true" ${bind}>${content}</jig-inplace>`,
  },
  'item-view': {
    imports: ['itemView'],
    templates: ['templateItem', 'templateSeparator', 'templateOverflow'],
    render: (bind, content) => `
      <jig-item-view style="width: 450px" idField="id" [items]="inputs().items" ${bind}>
        ${content}
      </jig-item-view>`,
    inputs: { items: ACTIONS },
  },
  'list-box': {
    imports: ['listBox'],
    templates: ['templateItem', 'templateGroup'],
    render: (bind, content) =>
      `<jig-list-box [items]="inputs().items" ${bind}>${content}</jig-list-box>`,
    inputs: { items: GROUPS },
  },
  'list-box without items': {
    imports: ['listBox'],
    templates: ['templateEmpty'],
    render: (bind, content) => `<jig-list-box [items]="[]" ${bind}>${content}</jig-list-box>`,
  },
  menu: {
    imports: ['menu'],
    templates: ['templateItem'],
    render: (bind, content) => `<jig-menu [items]="inputs().items" ${bind}>${content}</jig-menu>`,
    inputs: { items: ACTIONS },
  },
  meter: {
    imports: ['meter'],
    templates: ['templateLabel'],
    render: (bind, content) =>
      `<jig-meter [items]="[{ label: 'Used', value: 40 }]" ${bind}>${content}</jig-meter>`,
  },
  planner: {
    imports: ['planner'],
    templates: ['templateDayHeader'],
    render: (bind, content) =>
      `<jig-planner style="height: 300px" ${bind}>${content}</jig-planner>`,
  },
  'planner-header': {
    imports: ['planner', 'plannerHeader'],
    templates: ['templateTitle'],
    render: (bind, content) => `
      <jig-planner-header [planner]="planner" ${bind}>${content}</jig-planner-header>
      <jig-planner #planner style="height: 300px" />`,
  },
  rating: {
    imports: ['rating'],
    templates: ['templateIndicator'],
    render: (bind, content) => `<jig-rating [value]="3" ${bind}>${content}</jig-rating>`,
  },
  scroller: {
    imports: ['scroller'],
    templates: ['templateItem'],
    render: (bind, content) =>
      `<jig-scroller [items]="inputs().items" ${bind}>${content}</jig-scroller>`,
    inputs: { items: ACTIONS },
  },
  'select with a value': {
    imports: ['select', 'inputField'],
    templates: ['templateItem', 'templateGroup', 'templateSelectedItem', 'templateFooter'],
    render: (bind, content) => `
      <jig-input-field label="Letter">
        <jig-select value="Alpha" [options]="inputs().items" ${bind}>${content}</jig-select>
      </jig-input-field>`,
    inputs: { items: GROUPS },
    before: page => page.getByRole('combobox').click(),
  },
  'select with multiple values': {
    imports: ['select', 'inputField'],
    templates: ['templateSelectedItems'],
    render: (bind, content) => `
      <jig-input-field label="Letters">
        <jig-select [multiple]="true" [value]="['Alpha', 'Bravo']" [options]="inputs().items" ${bind}>
          ${content}
        </jig-select>
      </jig-input-field>`,
    inputs: { items: GROUPS },
  },
  'select without options': {
    imports: ['select', 'inputField'],
    templates: ['templateNoItems'],
    render: (bind, content) => `
      <jig-input-field label="Letter">
        <jig-select [options]="[]" ${bind}>${content}</jig-select>
      </jig-input-field>`,
    before: page => page.getByRole('combobox').click(),
  },
  tabs: {
    imports: ['tabs', 'tab'],
    templates: ['templateHeaderLeft', 'templateHeaderRight'],
    render: (bind, content) => `
      <jig-tabs ${bind}>
        ${content}
        <jig-tab tabId="a"><ng-template #header>A</ng-template><ng-template #content>A</ng-template></jig-tab>
      </jig-tabs>`,
  },
  'tag-input': {
    imports: ['tagInput', 'inputField'],
    templates: ['templateTag', 'templateSuggestion'],
    render: (bind, content) => `
      <jig-input-field label="Letters">
        <jig-tag-input [value]="['Alpha']" [suggestions]="['Bravo']" [suggestionsDebounce]="0" ${bind}>
          ${content}
        </jig-tag-input>
      </jig-input-field>`,
    before: page => page.getByRole('combobox').fill('Br'),
  },
  toolbar: {
    imports: ['toolbar', 'toolbarRegion', 'button'],
    templates: ['templateOverflow'],
    render: renderToolbar,
  },
  'toolbar popover': {
    imports: ['toolbar', 'toolbarRegion', 'button'],
    templates: ['templatePopoverContent'],
    render: renderToolbar,
    before: page => new JigToolbarHarness(page.locator('jig-toolbar')).openOverflow('start'),
  },
  tree: {
    imports: ['tree'],
    templates: ['templateItem'],
    render: (bind, content) => `<jig-tree [items]="inputs().items" ${bind}>${content}</jig-tree>`,
    inputs: { items: GROUPS },
  },
  'tree without items': {
    imports: ['tree'],
    templates: ['templateEmpty'],
    render: (bind, content) => `<jig-tree [items]="[]" ${bind}>${content}</jig-tree>`,
  },
};

/** The name `<ng-template #name>` has to carry for a template input. */
function refOf(input: string) {
  const name = input.replace('template', '');
  return name[0]!.toLowerCase() + name.slice(1);
}

function ngTemplates(inputs: string[]) {
  return inputs
    .map(i => `<ng-template #${refOf(i)}><span data-testid="${i}">${i}</span></ng-template>`)
    .join('');
}

for (const [name, { imports, templates, render, inputs, before }] of Object.entries(CASES)) {
  for (const [way, template] of [
    ['projected', render('', ngTemplates(templates))],
    [
      'passed as inputs',
      ngTemplates(templates) + render(templates.map(t => `[${t}]="${refOf(t)}"`).join(' '), ''),
    ],
  ] as const) {
    test(`${name}: templates ${way} replace the defaults`, async ({ page }) => {
      await loadComponent(page, { template, imports }, { inputs });
      await before?.(page);

      for (const t of templates) {
        await expect(page.getByTestId(t).filter({ visible: true }).first(), t).toBeVisible();
      }
    });
  }
}

for (const kind of ['toast', 'snackbar'] as const) {
  test(`${kind}: header and content templates replace the defaults`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          ${ngTemplates(['templateHeader', 'templateContent'])}
          <${kind}-trigger [options]="{ headerTemplate: header, contentTemplate: content }" />`,
        imports: [`${kind}Trigger` as const],
      },
      {}
    );
    await page.getByTestId(`show-${kind}`).click();

    await expect(page.getByTestId('templateHeader')).toBeVisible();
    await expect(page.getByTestId('templateContent')).toBeVisible();
  });
}

test('menu: submenus render the item template of the root menu', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-menu [items]="inputs().items">
          <ng-template #item let-item>Custom {{ item.label }}</ng-template>
        </jig-menu>`,
      imports: ['menu'],
    },
    { inputs: { items: [{ id: 'parent', label: 'Parent', children: ACTIONS }] } }
  );

  await page.getByRole('menuitem', { name: 'Custom Parent' }).click();
  await expect(page.getByRole('menuitem', { name: 'Custom Alpha' })).toBeVisible();
});

test('table: templates replace the group header, loading and error rows', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-table
          #table
          fieldId="id"
          [rows]="[{ id: 1, team: 'Core' }]"
          [groupBy]="inputs().dataSource ? null : 'team'"
          [loading]="inputs().loading"
          [dataSource]="inputs().dataSource"
        >
          <ng-template #header>
            <tr jigTableHeadTr><th [jigTableTh]="table.column('id')">ID</th></tr>
          </ng-template>
          <ng-template #body let-row>
            <tr [jigTableBodyTr]="row"><td jigTableTd>{{ row.data.id }}</td></tr>
          </ng-template>
          <ng-template #groupHeader let-group>
            <tr><td data-testid="group-header">{{ group.groupValue }}: {{ group.count }}</td></tr>
          </ng-template>
          <ng-template #loading><tr><td data-testid="loading">Loading</td></tr></ng-template>
          <ng-template #error let-error>
            <tr><td data-testid="error">{{ error.error.message }}</td></tr>
          </ng-template>
        </jig-table>`,
      imports: ['tableModule'],
    },
    { inputs: { loading: false, dataSource: null } }
  );
  await expect(page.getByTestId('group-header')).toHaveText('Core: 1');

  await handle.setInputs({ loading: true });
  await expect(page.getByTestId('loading')).toBeVisible();

  await handle.setInputs({
    loading: false,
    dataSource: evalValue(`async () => { throw new Error('Offline'); }`),
  });
  await expect(page.getByTestId('error')).toHaveText('Offline');
});
