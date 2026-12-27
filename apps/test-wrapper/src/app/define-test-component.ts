import '@angular/compiler';
import { ChangeDetectionStrategy, Component, inject, input, Type } from '@angular/core';

import { IMPORTS } from './imports';
import { type TemplateType, WindowService } from './window';

@Component({
  template: '',
})
export class TestComponentBase {
  public readonly inputs = input<any>({});
  private readonly _window = inject(WindowService);

  public output(key: string, value: any) {
    return this._window.handleOutput(key, value);
  }
}

export function defineTestComponent(template: TemplateType): Type<TestComponentBase> {
  const imports = template.imports.flatMap((x): Type<unknown> | Type<unknown>[] => IMPORTS[x]);

  @Component({
    template: template.template,
    imports,
  })
  class TestComponent extends TestComponentBase {}

  return TestComponent;
}
