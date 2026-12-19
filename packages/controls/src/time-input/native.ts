import {
  afterNextRender,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  type Signal,
} from '@angular/core';
import { Platform } from '@awdlab/jig/api/ng';

/**
 * When a field uses the platform's own picker: `auto` on touch devices, `always`, or `never`.
 */
export type JigNativePicker = 'auto' | 'always' | 'never';

/**
 * Whether the control renders the platform's own picker for `native`. Focus inside the host
 * moves to the new field's `input` when the mode switches.
 */
export function injectNativePicker(native: () => JigNativePicker): Signal<boolean> {
  const platform = inject(Platform);
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const injector = inject(Injector);
  const useNative = computed(() => {
    const mode = native();
    return mode === 'always' || (mode === 'auto' && platform.isTouchDeviceAfterRender());
  });
  let previous: boolean | undefined;
  effect(() => {
    const current = useNative();
    // Runs before the view swaps the field, so the old one still holds focus.
    if (
      previous !== undefined &&
      current !== previous &&
      host.contains(host.ownerDocument.activeElement)
    ) {
      afterNextRender(() => host.querySelector('input')?.focus(), { injector });
    }
    previous = current;
  });
  return useNative;
}
