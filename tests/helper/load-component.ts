import test, { expect, type Page } from '@playwright/test';
import {
  evalKey,
  type InputsType,
  type OutputsType,
  type TemplateType,
} from '../../apps/test-wrapper/src/app/window.js';

type Handle = {
  setInputs: (inputs: InputsType) => Promise<void>;
  setOutputs: (outputs: OutputsType) => Promise<void>;
  getOutputLog: () => Promise<Record<string, any[]>>;
};

export function evalValue(code: string): { [evalKey]: string } {
  return {
    [evalKey]: code,
  };
}

export async function loadComponent(
  page: Page,
  template: TemplateType,
  io?: {
    inputs?: InputsType;
    outputs?: OutputsType;
  },
  options?: { search?: string }
) {
  return await test.step('Load Component', async () => {
    // JIG_TEST_WRAPPER_URL lets a second worktree run against its own wrapper port.
    const base =
      process.env['JIG_TEST_WRAPPER_URL'] ??
      (process.env['CI'] ? 'http://localhost:4222' : 'http://hostmachine:4222');
    await page.goto(`${base}${options?.search ?? ''}`);
    await expect(page.locator('body')).toHaveAttribute('data-jig-test-wrapper');

    async function setTemplate(template: TemplateType) {
      await page.evaluate(
        ([param]) => {
          const t = (window as any).__jig_test_wrapper.template as (val: TemplateType) => void;
          t(param);
        },
        [template]
      );
    }

    async function setInputs(inputs: InputsType) {
      await test.step('Set inputs', async () => {
        await page.evaluate(
          ([param]) => {
            const i = (window as any).__jig_test_wrapper.inputs as (
              val: InputsType
            ) => Promise<void>;
            return i(param);
          },
          [inputs]
        );
      });
    }

    async function setOutputs(outputs: OutputsType) {
      await test.step('Set outputs', async () => {
        await page.evaluate(
          ([param]) => {
            const o = (window as any).__jig_test_wrapper.outputs as (val: OutputsType) => void;
            o(param);
          },
          [outputs]
        );
      });
    }

    async function getOutputLog() {
      return await test.step('Get output log', async () => {
        return await page.evaluate(() => {
          const o = (window as any).__jig_test_wrapper.outputLog as Record<string, any[]>;
          return o;
        });
      });
    }

    async function getOutputLogAndClear() {
      return await test.step('Get and clear output log', async () => {
        return await page.evaluate(() => {
          const o = (window as any).__jig_test_wrapper.outputLog as Record<string, any[]>;
          (window as any).__jig_test_wrapper.outputLog = {};
          return o;
        });
      });
    }

    // The component is created as soon as the template arrives, so its inputs have to be there first.
    if (io?.inputs) {
      await setInputs(io.inputs);
    }
    if (io?.outputs) {
      await setOutputs(io.outputs);
    }
    await setTemplate(template);

    // JIT-compiling the template on a cold, loaded CI run can outlast a per-assertion timeout.
    await expect
      .poll(() => page.evaluate(() => (window as any).__jig_test_wrapper.ready), {
        timeout: 30000,
        // The default backoff (100, 250, 500 ms) idles longer than most components take to render.
        intervals: [10, 20, 50],
      })
      .toBe(true);

    return {
      setInputs: (inputs: InputsType) => setInputs(inputs),
      setOutputs: (outputs: OutputsType) => setOutputs(outputs),
      getOutputLog: () => getOutputLog(),
      getOutputLogAndClear: () => getOutputLogAndClear(),
    };
  });
}

export async function expectOutput(handle: Handle, key: string, value: any) {
  await expect(async () => {
    expect((await handle.getOutputLog())[key]).toEqual(value);
  }).toPass();
}
