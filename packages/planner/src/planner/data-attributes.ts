import { Directive, effect, ElementRef, inject, input } from '@angular/core';

/** Mirrors a record onto `data-*` attributes; `false` and `undefined` remove an attribute. */
@Directive({ selector: '[jigPlannerData]' })
export class JigPlannerData {
  /**
   * The attributes to set, without the `data-` prefix.
   * @alias jigPlannerData
   */
  public readonly data = input.required<Record<string, string | boolean | undefined>>({
    alias: 'jigPlannerData',
  });

  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private _applied: string[] = [];

  constructor() {
    effect(() => {
      const data = this.data();
      const names: string[] = [];
      for (const [key, value] of Object.entries(data)) {
        const name = `data-${key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`;
        if (value === undefined || value === false) continue;
        this._element.setAttribute(name, value === true ? '' : value);
        names.push(name);
      }
      for (const name of this._applied) {
        if (!names.includes(name)) this._element.removeAttribute(name);
      }
      this._applied = names;
    });
  }
}
