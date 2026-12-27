import type { TemplateType } from '../../apps/test-wrapper/src/app/window.js';
import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';
import test from '../helper/test';

const COLORS = ['primary', 'accent', 'surface', 'info', 'success', 'warning', 'error'];

const INPUTS = {
  date: new Date(2020, 2, 10),
  tags: ['Alpha', 'Bravo'],
  items: [
    { id: 'a', value: 'a', label: 'Alpha' },
    { id: 'b', value: 'b', label: 'Bravo', disabled: true },
    { id: 'c', value: 'c', label: 'Charlie' },
  ],
  nodes: [
    { label: 'src', value: 'src', items: [{ label: 'app.ts', value: 'app' }] },
    { label: 'tests', value: 'tests' },
  ],
  rows: [
    { id: 1, name: 'Ada', role: 'Admin' },
    { id: 2, name: 'Bo', role: 'User' },
  ],
};

/** The controls in the states that a theme styles differently. */
const GALLERIES: Record<string, { imports: TemplateType['imports']; template: string }> = {
  actions: {
    imports: [
      'button',
      'buttonGroup',
      'chip',
      'kbd',
      'paginator',
      'selectButton',
      'tag',
      'toggleButton',
    ],
    template: `
      ${['primary', 'secondary']
        .map(
          kind =>
            `<div class="row">${COLORS.map(color => `<button jigButton kind="${kind}" color="${color}">${color}</button>`).join('')}</div>`
        )
        .join('')}
      <div class="row">${COLORS.map(color => `<jig-tag color="${color}">${color}</jig-tag>`).join('')}</div>
      <div class="row">
        <button jigButton disabled>Disabled</button>
        <jig-button-group label="Edit"><button jigButton>Cut</button><button jigButton>Copy</button></jig-button-group>
        <jig-select-button label="Letter" [options]="inputs().items" value="a" />
        <jig-toggle-button label="On" [value]="true" />
        <jig-chip closable>Chip</jig-chip>
        <jig-kbd shortcut="mod+k" />
      </div>
      <jig-paginator [totalItems]="100" [pageSize]="10" />`,
  },
  inputs: {
    imports: [
      'checkbox',
      'input',
      'inputField',
      'numberInput',
      'otp',
      'radio',
      'radioGroup',
      'rating',
      'select',
      'slider',
      'switch',
      'tagInput',
    ],
    template: `
      <div class="row">
        <jig-input-field label="Text"><input jigInput value="Text" /></jig-input-field>
        <jig-input-field label="Disabled"><input jigInput value="Text" disabled /></jig-input-field>
        <jig-input-field label="Invalid"><input jigInput value="Text" invalid invalidOn="immediate" /></jig-input-field>
      </div>
      <div class="row">
        <jig-input-field label="Number"><input jigNumberInput [value]="42" /></jig-input-field>
        <jig-input-field label="Select"><jig-select [options]="inputs().items" value="a" /></jig-input-field>
        <jig-input-field label="Tags"><jig-tag-input [value]="inputs().tags" /></jig-input-field>
      </div>
      <div class="row">
        <jig-checkbox label="Off" />
        <jig-checkbox label="On" [value]="true" />
        <jig-checkbox label="Disabled" [value]="true" disabled />
        <jig-switch label="Off" />
        <jig-switch label="On" [value]="true" />
        <jig-radio-group label="Letter" value="a">
          <jig-radio value="a">Alpha</jig-radio>
          <jig-radio value="b">Bravo</jig-radio>
        </jig-radio-group>
      </div>
      <div class="row">
        <jig-rating label="Rating" [value]="3" />
        <jig-otp label="Code" [length]="4" value="12" />
        <jig-slider label="Volume" [value]="40" style="width: 200px" />
      </div>`,
  },
  data: {
    imports: ['breadcrumb', 'calendar', 'listBox', 'menu', 'tableModule', 'template', 'tree'],
    template: `
      <jig-breadcrumb [items]="inputs().items" />
      <div class="row">
        <jig-calendar inline [value]="inputs().date" />
        <jig-list-box label="Letters" value="a" style="width: 160px; height: 120px" [items]="inputs().items" />
        <jig-menu label="Actions" [items]="inputs().items" />
        <jig-tree label="Files" style="width: 160px; height: 120px" [items]="inputs().nodes" />
      </div>
      <jig-table #table label="People" fieldId="id" style="height: 120px" striped [rows]="inputs().rows">
        <ng-template #header>
          <tr jigTableHeadTr>
            <th [jigTableTh]="table.column('name')" jigTableSortableColumn>Name</th>
            <th [jigTableTh]="table.column('role')">Role</th>
          </tr>
        </ng-template>
        <ng-template #body let-row [jigTemplate]="table.templateTypes.body">
          <tr [jigTableBodyTr]="row">
            <td jigTableTd>{{ row.data.name }}</td>
            <td jigTableTd>{{ row.data.role }}</td>
          </tr>
        </ng-template>
      </jig-table>`,
  },
  feedback: {
    imports: [
      'accordion',
      'accordionPanel',
      'avatar',
      'message',
      'meter',
      'progress',
      'step',
      'stepper',
      'tab',
      'tabs',
    ],
    template: `
      ${['info', 'success', 'warning', 'error'].map(color => `<jig-message color="${color}">${color}</jig-message>`).join('')}
      <div class="row">
        <jig-avatar initials="AL" />
        <jig-progress aria-label="Upload" [value]="40" style="width: 200px" />
        <jig-meter label="Disk" [items]="[{ label: 'Used', value: 70 }]" style="width: 200px" />
      </div>
      <jig-accordion [expandedPanels]="['open']">
        <jig-accordion-panel panelId="open" header="Open"><ng-template #content>Content</ng-template></jig-accordion-panel>
        <jig-accordion-panel panelId="closed" header="Closed"><ng-template #content>Content</ng-template></jig-accordion-panel>
      </jig-accordion>
      <jig-tabs activeTab="first">
        <jig-tab tabId="first"><ng-template #header>First</ng-template><ng-template #content>First content</ng-template></jig-tab>
        <jig-tab tabId="second"><ng-template #header>Second</ng-template><ng-template #content>Second content</ng-template></jig-tab>
      </jig-tabs>
      <jig-stepper [active]="1">
        <jig-step label="One" completed><ng-template #content>First step</ng-template></jig-step>
        <jig-step label="Two"><ng-template #content>Second step</ng-template></jig-step>
      </jig-stepper>`,
  },
};

for (const theme of ['shade', 'material']) {
  for (const scheme of ['light', 'dark'] as const) {
    for (const [name, { imports, template }] of Object.entries(GALLERIES)) {
      test(`${theme} ${scheme}: ${name}`, async ({ page }, testInfo) => {
        await page.emulateMedia({ colorScheme: scheme });
        await loadComponent(
          page,
          {
            template: `
              <style>.row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px }</style>
              <div style="display: grid; gap: 16px; padding: 16px; color: var(--jig-color-text); background: var(--jig-color-background)">${template}</div>`,
            imports,
          },
          { inputs: INPUTS },
          { search: `?theme=${theme}` }
        );
        await page.evaluate(
          dark => document.documentElement.classList.toggle('dark', dark),
          scheme === 'dark'
        );
        // The palettes of these themes are theirs to choose; nova's contrast has its own tests.
        await expectNoA11yViolations(page, { disableRules: ['color-contrast'] });
        await expectScreenshot(page, testInfo);
      });
    }
  }
}
