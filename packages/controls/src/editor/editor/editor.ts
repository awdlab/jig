import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { ElementRef } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInput } from '@awdlab/jig/input';
import { JigToolbar } from '@awdlab/jig/toolbar';
import { JigTooltip } from '@awdlab/jig/tooltip';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { I18n } from '@awdlab/jig/i18n';
import { editorControlTemplate } from '@awdlab/jig-themes/editor/templates/editor';

import { EditorTemplates } from './editor-templates';
import { DEFAULT_EDITOR_TOOLS, EDITOR_TOOLS } from '../tools';

import type { EditorTool } from '../tools';
import type { EditorFooterContext } from './editor-templates';
import type {} from '@awdlab/jig-themes/editor/templates';
import type { Editor } from '@tiptap/core';

/**
 * A rich text editor built on Tiptap, with a toolbar and content styled by the jig theme. Its
 * value is an HTML string, so it works with signal forms, reactive forms and `[(value)]`.
 * Tiptap loads on first use, so apps that never show an editor don't ship it.
 *
 * @example
 * <jig-editor [(value)]="html" placeholder="Write something…" />
 *
 * @category control
 */
@Component({
  selector: 'jig-editor',
  templateUrl: './editor.html',
  imports: [NgTemplateOutlet, JigPt, JigButton, JigIcon, JigInput, JigToolbar, JigTooltip],
  providers: [provideSelf(JigEditor)],
})
export class JigEditor extends EditorTemplates {
  /** Shown while the document is empty. */
  public readonly placeholder = input('');
  /**
   * The toolbar buttons in order, `'|'` for a separator. An empty list hides the toolbar.
   * @default DEFAULT_EDITOR_TOOLS
   */
  public readonly tools = input<readonly EditorTool[]>(DEFAULT_EDITOR_TOOLS);

  protected readonly theme = this.injectThemeTemplate(editorControlTemplate, {
    root: true,
    invalid: () => this.invalidState(),
    readonly: () => this.readonly(),
    disabled: () => this.disabled(),
  });

  protected readonly i18n = inject(I18n).translations;
  protected readonly definitions = EDITOR_TOOLS;
  protected readonly linkOpen = signal(false);

  private readonly _destroyRef = inject(DestroyRef);
  private readonly _content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly _linkInput = viewChild<ElementRef<HTMLInputElement>>('linkInput');
  private readonly _editor = signal<Editor | null>(null);
  // Bumped on every Tiptap transaction so toolbar state recomputes.
  private readonly _transactions = signal(0);
  private _emitted: string | null = null;
  private _destroyed = false;

  /** The Tiptap editor once it has loaded, for commands the toolbar doesn't cover. */
  public readonly instance = this._editor.asReadonly();

  protected readonly footerContext = computed<EditorFooterContext>(() => {
    this._transactions();
    const editor = this._editor();
    if (!editor) return { $implicit: null, words: 0, characters: 0 };
    const text = editor.getText().trim();
    return {
      $implicit: editor,
      words: text ? text.split(/\s+/).length : 0,
      characters: editor.state.doc.textContent.length,
    };
  });

  constructor() {
    super();
    afterNextRender(() => void this.create());
    this._destroyRef.onDestroy(() => {
      this._destroyed = true;
      this._editor()?.destroy();
    });

    effect(() => {
      const editor = this._editor();
      const value = this.value() ?? '';
      if (editor && value !== this._emitted) {
        this._emitted = value;
        editor.commands.setContent(value, { emitUpdate: false });
      }
    });
    effect(() => this._editor()?.setEditable(!this.disabled() && !this.readonly(), false));
    effect(() => {
      const dom = this._editor()?.view.dom;
      if (!dom) return;
      const set = (name: string, value: string | null) =>
        value === null ? dom.removeAttribute(name) : dom.setAttribute(name, value);
      set('id', this.inputId());
      set('aria-label', this.label());
      set('aria-labelledby', this.labelledBy());
      set('aria-invalid', this.invalidState() ? 'true' : null);
      set('aria-required', this.requiredState() ? 'true' : null);
      set('aria-disabled', this.disabled() ? 'true' : null);
      set('aria-readonly', this.readonly() ? 'true' : null);
    });
  }

  /** Moves focus into the document. */
  public focus(): void {
    this._editor()?.commands.focus();
  }

  protected toolName(tool: Exclude<EditorTool, '|'>): string {
    return this.i18n[`editor_${tool}`]();
  }

  protected active(tool: Exclude<EditorTool, '|'>): boolean {
    this._transactions();
    const editor = this._editor();
    return !!editor && this.definitions[tool].active(editor);
  }

  protected enabled(tool: Exclude<EditorTool, '|'>): boolean {
    this._transactions();
    const editor = this._editor();
    return (
      !!editor && !this.disabled() && !this.readonly() && this.definitions[tool].enabled(editor)
    );
  }

  protected run(tool: Exclude<EditorTool, '|'>): void {
    const editor = this._editor();
    if (!editor) return;
    if (tool === 'link') {
      this.toggleLinkForm();
      return;
    }
    this.definitions[tool].run(editor);
  }

  protected toggleLinkForm(): void {
    if (this.linkOpen()) {
      this.closeLinkForm();
      return;
    }
    this.linkOpen.set(true);
    queueMicrotask(() => {
      const input = this._linkInput()?.nativeElement;
      if (!input) return;
      input.value = (this._editor()?.getAttributes('link')['href'] as string | undefined) ?? '';
      input.focus();
    });
  }

  protected applyLink(href: string): void {
    const chain = this._editor()?.chain().focus().extendMarkRange('link');
    if (href.trim()) chain?.setLink({ href: href.trim() }).run();
    else chain?.unsetLink().run();
    this.linkOpen.set(false);
  }

  protected removeLink(): void {
    this._editor()?.chain().focus().extendMarkRange('link').unsetLink().run();
    this.linkOpen.set(false);
  }

  protected closeLinkForm(): void {
    this.linkOpen.set(false);
    this.focus();
  }

  private async create(): Promise<void> {
    const [{ Editor }, { StarterKit }, { Placeholder }] = await Promise.all([
      import('@tiptap/core'),
      import('@tiptap/starter-kit'),
      import('@tiptap/extensions'),
    ]);
    if (this._destroyed) return;
    this._emitted = this.value() ?? '';
    const editor = new Editor({
      element: this._content().nativeElement,
      extensions: [
        StarterKit.configure({ link: { openOnClick: false }, trailingNode: false }),
        Placeholder.configure({ placeholder: () => this.placeholder() }),
      ],
      content: this._emitted,
      editable: !this.disabled() && !this.readonly(),
      editorProps: {
        attributes: {
          class: this.theme.class('editable'),
          role: 'textbox',
          'aria-multiline': 'true',
        },
      },
      onTransaction: () => this._transactions.update(count => count + 1),
      onBlur: () => this.markTouched(),
      onUpdate: ({ editor: updated }) => {
        this._emitted = updated.isEmpty ? '' : updated.getHTML();
        this.value.set(this._emitted);
      },
    });
    this._editor.set(editor);
  }
}
