import { Component, computed, inject, input } from '@angular/core';
import { JIG_CONFIG } from '@awdlab/jig/api/ng';
import { JigBase, JigPt, provideSelf } from '@awdlab/jig/base';
import { I18n } from '@awdlab/jig/i18n';
import { optionalBooleanAttribute } from '@awdlab/jig/utils-ng';
import { kbdControlTemplate } from '@awdlab/jig-themes/templates/kbd';

import { formatShortcut, type ShortcutKeyName } from './shortcut';

/**
 * Displays a keyboard shortcut as glyphs, e.g. `mod+shift+a` → `⇧⌘A`.
 * @category control
 */
@Component({
  selector: 'jig-kbd',
  templateUrl: './kbd.html',
  imports: [JigPt],
  providers: [provideSelf(JigKbd)],
})
export class JigKbd extends JigBase<'kbd'> {
  protected readonly theme = this.injectThemeTemplate(kbdControlTemplate, 'root');

  /**
   * The shortcut to display, as `+`-joined lowercase tokens — `mod+shift+a`, `escape`,
   * `alt+arrowup`. `mod` renders as the key it resolves to — ⌘ on macOS, ⌃ elsewhere;
   * `ctrl` renders ⌃. See {@link keyNames} for names instead of glyphs.
   */
  public readonly shortcut = input.required<string>();

  /**
   * Shows translated key names on Windows and Linux, e.g. `Ctrl Shift A`. macOS keeps the glyphs.
   * Set `defaults.kbd.keyNames` in the config to change it for the whole app.
   * @default false
   */
  public readonly keyNames = input(undefined, { transform: optionalBooleanAttribute });

  private readonly _config = inject(JIG_CONFIG);
  private readonly _i18n = inject(I18n).translations;

  protected readonly display = computed(() => {
    const keyNames = this.keyNames() ?? this._config.defaults.kbd.keyNames;
    return formatShortcut(
      this.shortcut(),
      keyNames ? (key: ShortcutKeyName) => this._i18n[`kbd_${key}`]() : undefined
    );
  });
}
