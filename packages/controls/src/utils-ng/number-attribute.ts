import { numberAttribute } from '@angular/core';

/** `numberAttribute` that keeps `undefined`/`null`/`''` as "no bound" instead of `NaN`. */
export function optionalNumberAttribute(value: unknown): number | undefined {
  return value == null || value === '' ? undefined : numberAttribute(value);
}
