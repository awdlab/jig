import { loadComponent } from '../helper/load-component';
import test, { expect, type Page } from '../helper/test';
import type { TemplateType } from '../../apps/test-wrapper/src/app/window.js';

type IconCase = {
  imports: TemplateType['imports'];
  /** The icon inputs of the control; every one of them has to replace its default icon. */
  icons: string[];
  /** Renders the control so that all `icons` show, with `bind` as its icon inputs. */
  template: (bind: string) => string;
  inputs?: Record<string, unknown>;
  /** Brings icons on screen that need an interaction first. */
  before?: (page: Page) => Promise<void>;
};

const ITEMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map(label => ({ id: label, label }));

function icon(name: string) {
  return {
    body: `<path data-icon="${name}" d="M0 0h24v24H0z" />`,
    width: 24,
    height: 24,
  };
}

const CASES: Record<string, IconCase> = {
  accordion: {
    imports: ['accordion', 'accordionPanel'],
    icons: ['iconExpanded', 'iconCollapsed'],
    template: bind => `
      <jig-accordion ${bind} [expandedPanels]="['a']">
        <jig-accordion-panel panelId="a" header="A" />
        <jig-accordion-panel panelId="b" header="B" />
      </jig-accordion>`,
  },
  board: {
    imports: ['board'],
    icons: ['iconColumnMove'],
    template: bind =>
      `<jig-board ${bind} [columnsMovable]="true" [columns]="[{ id: 'a', title: 'A' }]" [cards]="[]" />`,
  },
  breadcrumb: {
    imports: ['breadcrumb'],
    icons: ['iconItemSeparator', 'iconOverflow'],
    template: bind => `<jig-breadcrumb ${bind} style="width: 160px" [items]="inputs().items" />`,
    inputs: { items: ITEMS },
  },
  checkbox: {
    imports: ['checkbox'],
    icons: ['iconChecked', 'iconUnchecked', 'iconIndeterminate'],
    template: bind => `
      <jig-checkbox label="Checked" ${bind} [value]="true" />
      <jig-checkbox label="Unchecked" ${bind} [value]="false" />
      <jig-checkbox label="Indeterminate" ${bind} [allowIndeterminate]="true" [value]="null" />`,
  },
  chip: {
    imports: ['chip'],
    icons: ['iconClose'],
    template: bind => `<jig-chip ${bind} [closable]="true">Chip</jig-chip>`,
  },
  command: {
    imports: ['command'],
    icons: ['iconSearch'],
    template: bind => `<jig-command ${bind} [open]="true" [items]="inputs().items" />`,
    inputs: { items: ITEMS },
  },
  drawer: {
    imports: ['drawer'],
    icons: ['iconClose'],
    template: bind => `<jig-drawer ${bind} [open]="true" header="Drawer">Content</jig-drawer>`,
  },
  'filter-bar': {
    imports: ['filterBar'],
    icons: ['iconSearch', 'iconFilter'],
    template: bind => `<jig-filter-bar ${bind} [properties]="inputs().properties" />`,
    inputs: { properties: [{ key: 'name', label: 'Name', dataType: 'string' }] },
  },
  'input-field': {
    imports: ['inputField', 'input'],
    icons: ['iconClearButton'],
    template: bind => `
      <jig-input-field ${bind} label="Name" [showClearButton]="true">
        <input jigInput value="Ada" />
      </jig-input-field>`,
  },
  'item-view': {
    imports: ['itemView'],
    icons: ['iconItemSeparator'],
    template: bind => `
      <jig-item-view ${bind} [items]="inputs().items" idField="id">
        <ng-template #item let-item>{{ item.label }}</ng-template>
      </jig-item-view>`,
    inputs: { items: ITEMS },
  },
  menu: {
    imports: ['menu'],
    icons: ['iconSubmenuIndicator', 'iconChecked'],
    template: bind => `<jig-menu ${bind} [items]="inputs().items" />`,
    inputs: {
      items: [
        { id: 'checked', label: 'Checked', type: 'checkbox', checked: true },
        { id: 'parent', label: 'Parent', children: ITEMS },
      ],
    },
  },
  'planner-header': {
    imports: ['planner', 'plannerHeader'],
    icons: ['iconPrevious', 'iconNext'],
    template: bind => `
      <jig-planner-header ${bind} [planner]="planner" />
      <jig-planner #planner style="height: 300px" />`,
  },
  rating: {
    imports: ['rating'],
    icons: ['iconFull', 'iconEmpty'],
    template: bind => `<jig-rating ${bind} [value]="3" />`,
  },
  select: {
    imports: ['select', 'inputField'],
    icons: ['iconFilter', 'iconDropdown'],
    template: bind => `
      <jig-input-field label="Letter">
        <jig-select ${bind} [filter]="true" [options]="['Alpha', 'Bravo']" />
      </jig-input-field>`,
    before: page => page.getByRole('combobox').click(),
  },
  'spin-buttons': {
    imports: ['numberInput', 'spinButtons', 'inputField'],
    icons: ['iconIncrement', 'iconDecrement'],
    template: bind => `
      <jig-input-field label="Amount">
        <input jigNumberInput />
        <jig-spin-buttons ${bind} />
      </jig-input-field>`,
  },
  state: {
    imports: ['state'],
    icons: ['iconCancelled', 'iconSuccess', 'iconWarning', 'iconError'],
    template: bind => `
      <jig-state ${bind} kind="cancelled" />
      <jig-state ${bind} kind="success" />
      <jig-state ${bind} kind="warning" />
      <jig-state ${bind} kind="error" />`,
  },
  step: {
    imports: ['stepper', 'step'],
    icons: ['iconStep'],
    template: bind => `
      <jig-stepper>
        <jig-step ${bind} label="One"><ng-template #content>One</ng-template></jig-step>
      </jig-stepper>`,
  },
  tabs: {
    imports: ['tabs', 'tab'],
    icons: ['iconScrollStart', 'iconScrollEnd'],
    template: bind => `
      <jig-tabs ${bind} activeTab="Charlie" style="width: 160px">
        @for (item of inputs().items; track item.id) {
          <jig-tab [tabId]="item.id">
            <ng-template #header>{{ item.label }}</ng-template>
            <ng-template #content>{{ item.label }}</ng-template>
          </jig-tab>
        }
      </jig-tabs>`,
    inputs: { items: ITEMS },
    before: page =>
      page
        .getByRole('tablist')
        .evaluate(list => (list.scrollLeft = 100))
        .then(),
  },
  'tag-input': {
    imports: ['tagInput', 'inputField'],
    icons: ['iconRemove'],
    template: bind => `
      <jig-input-field label="Tags"><jig-tag-input ${bind} [value]="['one']" /></jig-input-field>`,
  },
  'toggle-button': {
    imports: ['toggleButton'],
    icons: ['iconOn', 'iconOff'],
    template: bind => `
      <jig-toggle-button ${bind} label="On" [value]="true" />
      <jig-toggle-button ${bind} label="Off" [value]="false" />`,
  },
  toolbar: {
    imports: ['toolbar', 'toolbarRegion', 'button'],
    icons: ['iconOverflow'],
    template: bind => `
      <jig-toolbar ${bind} overflow="popover" style="width: 160px">
        <jig-toolbar-region placement="start">
          ${ITEMS.map(({ label }) => `<ng-template #item><button jigButton>${label}</button></ng-template>`).join('')}
        </jig-toolbar-region>
      </jig-toolbar>`,
  },
  upload: {
    imports: ['upload'],
    icons: ['iconUpload'],
    template: bind => `<jig-upload ${bind}><input type="file" /></jig-upload>`,
  },
};

for (const [name, { imports, icons, template, inputs, before }] of Object.entries(CASES)) {
  test(`${name}: icon inputs replace the default icons`, async ({ page }) => {
    await loadComponent(
      page,
      { template: template(icons.map(i => `[${i}]="inputs().${i}"`).join(' ')), imports },
      { inputs: { ...inputs, ...Object.fromEntries(icons.map(i => [i, icon(i)])) } }
    );
    await before?.(page);

    for (const name of icons) {
      await expect(page.locator(`[data-icon="${name}"]`).first(), name).toBeVisible();
    }
  });
}

for (const kind of ['toast', 'snackbar'] as const) {
  test(`${kind}: icon options replace the default icons`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<${kind}-trigger [options]="inputs().options" />`,
        imports: [`${kind}Trigger` as const],
      },
      {
        inputs: {
          options: {
            header: 'Saved',
            content: 'All changes are saved',
            closable: true,
            icon: icon('icon'),
            iconClose: icon('iconClose'),
          },
        },
      }
    );
    await page.getByTestId(`show-${kind}`).click();

    await expect(page.locator('[data-icon="icon"]')).toBeVisible();
    await expect(page.locator('[data-icon="iconClose"]')).toBeVisible();
  });
}

test('menu: submenus keep the icons of the root menu', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-menu [items]="inputs().items" [iconSubmenuIndicator]="inputs().icon" />`,
      imports: ['menu'],
    },
    {
      inputs: {
        icon: icon('iconSubmenuIndicator'),
        items: [
          {
            id: 'parent',
            label: 'Parent',
            children: [{ id: 'nested', label: 'Nested', children: ITEMS }],
          },
        ],
      },
    }
  );

  await page.getByRole('menuitem', { name: 'Parent' }).click();

  const nested = page.getByRole('menuitem', { name: 'Nested' });
  await expect(nested.locator('[data-icon="iconSubmenuIndicator"]')).toBeVisible();
});
