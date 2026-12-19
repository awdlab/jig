import {
  afterRenderEffect,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  type Signal,
} from '@angular/core';
import type { ValidationErrors } from '@angular/forms';
import { JIG_CONTROL } from '@awdlab/jig/base';
import { JigHint } from '@awdlab/jig/hint';
import { I18n } from '@awdlab/jig/i18n';
import { toggleIdRefs } from '@awdlab/jig/utils-ng';

import { injectJigControlState } from './control-state';
import {
  carriedMessage,
  injectJigErrorsMessages,
  isRecord,
  paramsFromValue,
  resolveUserMessage,
} from './messages';

import type {
  JigError,
  JigErrorsCustom,
  JigErrorsCustomEntry,
  JigErrorsMessageContext,
  JigErrorsMessages,
  JigErrorsMode,
  JigErrorsShowOn,
  JigErrorsSource,
  JigErrorsState,
} from './types';

/**
 * Resolves validation errors for the control it sits on and exposes them as
 * normalized, message-mapped signals — ready to bridge into a {@link JigHint}
 * via {@link JigErrors.hint}.
 *
 * Which form paradigm is in play is abstracted away by {@link injectJigControlState}:
 * template-driven (`ngModel`), reactive (`formControl` / `formControlName`) and
 * signal forms (`[formField]`) all surface as one reactive state, including
 * relevant parent-group errors and a no-form `touched` fallback.
 *
 * `jigErrorsCustom` layers on additional errors independently of any form, and
 * {@link JigErrors.showOn} controls when messages surface (defaults to
 * `touched`). Error keys map onto the shared message table; signal-forms
 * `minLength` / `maxLength` kinds have their own table entries alongside the
 * classic lowercase `minlength` / `maxlength`.
 *
 * @category control
 */
@Directive({
  selector: '[jigErrors]',
  exportAs: 'jigErrors',
})
export class JigErrors {
  /**
   * Hint instance that receives the resolved validation state.
   * @category inputs
   * @alias jigErrorsHint
   */
  public readonly hint = input<JigHint | undefined>(undefined, { alias: 'jigErrorsHint' });

  /**
   * Interaction state that controls when errors become visible.
   * @category inputs
   * @alias jigErrorsShowOn
   */
  public readonly showOn = input<JigErrorsShowOn>('touched', { alias: 'jigErrorsShowOn' });

  /**
   * Whether to show the first matching error or all messages.
   * @category inputs
   * @alias jigErrorsMode
   */
  public readonly mode = input<JigErrorsMode>('first', { alias: 'jigErrorsMode' });

  /**
   * Per-instance messages that override globally provided defaults.
   * @category inputs
   * @alias jigErrorsMessages
   */
  public readonly messages = input<JigErrorsMessages | null>(null, { alias: 'jigErrorsMessages' });

  /**
   * Additional errors supplied independently of Angular form validation.
   * @category inputs
   * @alias jigErrorsCustom
   */
  public readonly custom = input<JigErrorsCustom>(null, { alias: 'jigErrorsCustom' });

  /** Paradigm-agnostic view of the host control (see {@link injectJigControlState}). */
  private readonly _state = injectJigControlState();
  private readonly _i18n = inject(I18n).translations;
  private readonly _globalMessages = injectJigErrorsMessages();
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _control = inject(JIG_CONTROL, { optional: true, self: true }) as {
    inputId?: () => string;
    describedBy?: () => string | null;
  } | null;

  public readonly errors: Signal<readonly JigError[]> = computed(() => [
    ...this._normalizeErrors(this._state.errors(), 'control'),
    ...this._normalizeGroupErrors(),
    ...this._normalizeCustomErrors(),
  ]);

  public readonly firstError = computed(() => this.errors()[0] ?? null);

  public readonly pending = computed(() => this._state.pending());

  /**
   * Whether the i18n error defaults are loaded. Probes a core key that every
   * locale defines — until the async translation import lands, `_translate`
   * echoes the key path back, which this detects.
   */
  private readonly _i18nReady = computed(() => this._translate('required', {}) !== undefined);

  /**
   * Whether display should wait: some visible error depends on the i18n default
   * (no instance / carried / global message) and translations aren't loaded yet.
   */
  private readonly _awaitingI18n = computed(
    () => !this._i18nReady() && this.errors().some(error => this._dependsOnI18n(error))
  );

  public readonly visible = computed(() => {
    if (!this.errors().length && !this.pending()) {
      return false;
    }

    // Hold errors until the i18n defaults load, so a default message never flashes as its raw key.
    if (!this.pending() && this._awaitingI18n()) {
      return false;
    }

    switch (this.showOn()) {
      case 'always':
        return true;
      case 'never':
        return false;
      case 'dirty':
        return this._state.dirty();
      case 'submitted':
        return this._state.submitted();
      case 'touched':
      default:
        return this._state.touched();
    }
  });

  public readonly message = computed(() => {
    if (!this.visible()) {
      return null;
    }

    if (this.pending()) {
      return this._translate('pending', {}) ?? 'Validating...';
    }

    const errors = this.errors();
    if (this.mode() === 'all') {
      return errors.map(error => error.message).join('\n') || null;
    }

    return errors[0]?.message ?? null;
  });

  public readonly state: Signal<JigErrorsState> = computed(() => ({
    visible: this.visible(),
    pending: this.pending(),
    errors: this.errors(),
    firstError: this.firstError(),
    message: this.message(),
  }));

  constructor() {
    // `jigErrors` renders the error *message* only — it never touches invalid
    // styling. The control owns its invalid border (via its own `invalidOn`
    // trigger), and the input field mirrors its child. See {@link JigErrors}.
    effect(() => {
      this.hint()?.setValidationState(this.state());
    });
    afterRenderEffect(onCleanup => {
      const id = this.hint()?.controlId();
      // Re-run when the control rewrites its own `aria-describedby` binding.
      this._control?.describedBy?.();
      const target = this._describedTarget();
      if (!id) return;
      toggleIdRefs(target, 'aria-describedby', id, 'append');
      onCleanup(() => toggleIdRefs(target, 'aria-describedby', id, 'remove'));
    });
  }

  /** The control's focusable element: the host, or its inner `inputId` element for composite controls. */
  private _describedTarget(): HTMLElement {
    const host = this._host.nativeElement;
    const inputId = this._control?.inputId?.();
    if (!inputId || host.id === inputId) return host;
    return host.querySelector<HTMLElement>(`#${CSS.escape(inputId)}`) ?? host;
  }

  private _normalizeGroupErrors(): readonly JigError[] {
    return this._normalizeErrors(this._state.parentErrors(), 'group').filter(error =>
      this._isGroupErrorRelevant(error.value)
    );
  }

  private _normalizeCustomErrors(): readonly JigError[] {
    const errors = this.custom();
    if (!errors) {
      return [];
    }

    if (Array.isArray(errors)) {
      return errors.map(error =>
        typeof error === 'string'
          ? this._createError(error, true, 'custom')
          : this._createCustomEntryError(error)
      );
    }

    return this._normalizeErrors(errors, 'custom');
  }

  private _normalizeErrors(
    errors: ValidationErrors | null | undefined,
    source: JigErrorsSource
  ): readonly JigError[] {
    if (!errors) {
      return [];
    }

    return Object.entries(errors).map(([key, value]) => this._createError(key, value, source));
  }

  private _createCustomEntryError(error: JigErrorsCustomEntry): JigError {
    const value = error.value ?? true;
    const params = error.params ?? paramsFromValue(value);
    const context: JigErrorsMessageContext = { key: error.key, value, source: 'custom', params };
    const message = error.message ?? this._resolveMessage(context);

    return { key: error.key, value, source: 'custom', params, message };
  }

  private _createError(key: string, value: unknown, source: JigErrorsSource): JigError {
    const params = paramsFromValue(value);
    const context: JigErrorsMessageContext = { key, value, source, params };

    return { key, value, source, params, message: this._resolveMessage(context) };
  }

  /**
   * Resolves a display message for an error, in priority order:
   * per-instance {@link messages} → a message carried on the error
   * itself → globally provided messages → the i18n `errors.*` default → the key.
   */
  private _resolveMessage(context: JigErrorsMessageContext): string {
    return (
      resolveUserMessage(context, this.messages() ?? {}) ??
      carriedMessage(context.value) ??
      resolveUserMessage(context, this._globalMessages) ??
      this._translate(context.key, context.params) ??
      context.key
    );
  }

  /**
   * Whether an error's message can only come from the i18n default (or the raw
   * key fallback) — i.e. no per-instance, carried, or global message applies.
   * Such errors are held from display until translations load (see
   * {@link _awaitingI18n}); all others show immediately.
   */
  private _dependsOnI18n(error: JigError): boolean {
    const context: JigErrorsMessageContext = {
      key: error.key,
      value: error.value,
      source: error.source,
      params: error.params,
    };
    return (
      resolveUserMessage(context, this.messages() ?? {}) === undefined &&
      carriedMessage(context.value) === undefined &&
      resolveUserMessage(context, this._globalMessages) === undefined
    );
  }

  /**
   * Looks up an i18n default for the error, preferring the host control's own
   * `{scope}_errors_{key}` over the shared `errors_{key}`, and interpolating the
   * error params.
   */
  private _translate(key: string, params: Record<string, unknown>): string | undefined {
    // Theme scopes are kebab-case (`tag-input`); translation keys are camelCase.
    const scope = this._state
      .controlScope()
      ?.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());
    return (
      (scope ? this._lookup(`${scope}_errors_${key}`, params) : undefined) ??
      this._lookup(`errors_${key}`, params)
    );
  }

  /**
   * Resolves one flat translation path. Returns `undefined` when the key is
   * unknown or translations aren't loaded — `signal-translate` echoes the path
   * back in that case, which we detect.
   */
  private _lookup(path: string, params: Record<string, unknown>): string | undefined {
    const message = this._i18n._unsafe[path]?.(params);
    return message === undefined || message === path ? undefined : message;
  }

  private _isGroupErrorRelevant(value: unknown): boolean {
    const name = this._state.name;
    if (name === null || name === undefined || !isRecord(value)) {
      return false;
    }

    const controlName = String(name);
    return (
      hasMatchingName(value['control'], controlName) ||
      hasMatchingName(value['controlName'], controlName) ||
      hasMatchingName(value['field'], controlName) ||
      hasMatchingName(value['controls'], controlName) ||
      hasMatchingName(value['controlNames'], controlName) ||
      hasMatchingName(value['fields'], controlName)
    );
  }
}

function hasMatchingName(value: unknown, controlName: string): boolean {
  if (Array.isArray(value)) {
    return value.some(item => hasMatchingName(item, controlName));
  }
  if (value === null || value === undefined || isRecord(value)) {
    return false;
  }
  return String(value) === controlName;
}
