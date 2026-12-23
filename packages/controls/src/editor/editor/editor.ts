import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { ElementRef, TemplateRef } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigPopover } from '@awdlab/jig/popover';
import { JigAutofocus } from '@awdlab/jig/directives';
import type { Anchor } from '@awdlab/jig/api/ng';
import { JigToolbar, JigToolbarRegion } from '@awdlab/jig/toolbar';
import type { ToolbarOverflow } from '@awdlab/jig/toolbar';
import { JigTooltip } from '@awdlab/jig/tooltip';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { I18n } from '@awdlab/jig/i18n';
import { toggleIdRefs } from '@awdlab/jig/utils-ng';
import { editorControlTemplate } from '@awdlab/jig-themes/templates/editor';

import { EditorTemplates } from './editor-templates';
import { flattenTables, keepSpaces } from '../html';
import { createMarkdownFormat } from '../markdown';
import { DEFAULT_EDITOR_TOOLS, EDITOR_TOOLS, starterKitOptions } from '../tools';

import type { MarkdownFormat } from '../markdown';
import type { EditorFeature, EditorFormat, EditorTool } from '../tools';
import type { EditorFooterContext, EditorToolbarContext } from './editor-templates';
import type { Editor } from '@tiptap/core';

/**
 * A rich text editor built on Tiptap, with a toolbar and content styled by the jig theme. Its
 * value is an HTML or Markdown string, so it works with signal forms, reactive forms and `[(value)]`.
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
  imports: [
    NgTemplateOutlet,
    JigPt,
    JigButton,
    JigIcon,
    JigInput,
    JigInputField,
    JigPopover,
    JigAutofocus,
    JigToolbar,
    JigToolbarRegion,
    JigTooltip,
  ],
  providers: [provideSelf(JigEditor)],
})
export class JigEditor extends EditorTemplates {
  public override readonly isFieldControl = true;

  /**
   * What the value is read and written as. `'markdown'` needs the optional peer `@tiptap/markdown`; switching reads the current value again in the new format.
   * @default html
   */
  public readonly format = input<EditorFormat>('html');
  /** Shown while the document is empty. */
  public readonly placeholder = input('');
  /**
   * The toolbar buttons in order, `'|'` for a separator. An empty list hides the toolbar; every tool also enables its {@link features}.
   * @default DEFAULT_EDITOR_TOOLS
   */
  public readonly tools = input<readonly EditorTool[]>(DEFAULT_EDITOR_TOOLS);
  /**
   * Formatting the document supports beyond {@link tools}, through shortcuts, markdown and paste only. Anything in neither list is stripped from the content.
   * @default []
   */
  public readonly features = input<readonly EditorFeature[]>([]);
  /**
   * Tab and Shift+Tab indent and outdent list items. Otherwise they always move the focus, so keyboard users can leave the editor without changing the text.
   * @default false
   */
  public readonly captureTab = input(false, { transform: booleanAttribute });
  /**
   * What the built-in toolbar does when its tools don't fit: `'wrap'` adds rows, `'popover'` collapses the rest behind a `…` button.
   * @default wrap
   */
  public readonly toolbarOverflow = input<ToolbarOverflow>('wrap');

  /**
   * Turns markdown into formatting while typing or pasting, e.g. `**bold**` or `- ` for a list. Toolbar and keyboard shortcuts work either way.
   * @default true
   */
  public readonly markdownShortcuts = input(true, { transform: booleanAttribute });

  protected readonly theme = this.injectThemeTemplate(editorControlTemplate, {
    root: true,
    invalid: () => this.invalidState(),
    readonly: () => this.readonly(),
    disabled: () => this.disabled(),
  });

  protected readonly i18n = inject(I18n).translations;
  protected readonly definitions = EDITOR_TOOLS;
  protected readonly linkOpen = signal(false);
  protected readonly linkAnchor = signal<Anchor>({ x: 0, y: 0 });

  private readonly _destroyRef = inject(DestroyRef);
  private readonly _content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly _linkInput = viewChild<ElementRef<HTMLInputElement>>('linkInput');
  /** @internal */
  public readonly toolbarBlock = viewChild<TemplateRef<{ $implicit: boolean }>>('toolbarBlock');
  private readonly _toolbarOutlets = signal(0);
  protected readonly detached = computed(() => this._toolbarOutlets() > 0);
  private readonly _editor = signal<Editor | null>(null);
  private readonly _features = computed(
    () =>
      new Set<EditorFeature>([
        ...this.tools().filter(tool => tool !== '|' && tool !== 'undo' && tool !== 'redo'),
        ...this.features(),
      ])
  );
  private readonly _schema = computed(() => [...this._features()].sort().join());
  private _creation = 0;
  // Bumped on every Tiptap transaction so toolbar state recomputes.
  private readonly _transactions = signal(0);
  private _emitted: string | null = null;
  private _markdown: MarkdownFormat | null = null;
  private _destroyed = false;

  /** The Tiptap editor once it has loaded, for commands the toolbar doesn't cover. */
  public readonly instance = this._editor.asReadonly();
  /** Emits the error when Tiptap could not be loaded, e.g. offline or after a deployment; the editor stays empty then and {@link instance} `null`. */
  public readonly loadFailed = output<unknown>();

  protected readonly toolbarContext = computed<EditorToolbarContext>(() => ({
    $implicit: this.tools().map(tool =>
      tool === '|'
        ? tool
        : {
            tool,
            name: this.toolName(tool),
            icon: this.definitions[tool].icon,
            active: this.active(tool),
            enabled: this.enabled(tool),
            run: (event?: Event) => this.run(tool, event),
          }
    ),
    editor: this._editor(),
  }));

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
    effect(() => {
      this._schema();
      this.markdownShortcuts();
      this.format();
      if (untracked(this._editor)) void this.create();
    });
    this._destroyRef.onDestroy(() => {
      this._destroyed = true;
      this._editor()?.destroy();
    });

    effect(() => {
      const editor = this._editor();
      const value = this.value() ?? '';
      if (editor && value !== this._emitted) {
        this._emitted = value;
        editor.commands.setContent(this.toHtml(value), { emitUpdate: false });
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
      set('aria-invalid', this.invalidState() ? 'true' : null);
      set('aria-required', this.requiredState() ? 'true' : null);
      set('aria-disabled', this.disabled() ? 'true' : null);
      set('aria-readonly', this.readonly() ? 'true' : null);
      set('tabindex', this.readonly() && !this.disabled() ? '0' : null);
    });
    effect(onCleanup => {
      const dom = this._editor()?.view.dom;
      const labelledBy = this.labelledBy();
      if (!dom || !labelledBy) return;
      toggleIdRefs(dom, 'aria-labelledby', labelledBy, 'append');
      onCleanup(() => toggleIdRefs(dom, 'aria-labelledby', labelledBy, 'remove'));
    });
  }

  /**
   * Moves the toolbar into a `jig-editor-toolbar` until the returned release runs.
   * @internal
   */
  public attachToolbar(): () => void {
    this._toolbarOutlets.update(count => count + 1);
    return () => this._toolbarOutlets.update(count => count - 1);
  }

  /** Moves focus into the document. */
  public focus(): void {
    this._editor()?.commands.focus();
  }

  public override focusFromPointer(_event: MouseEvent): boolean {
    if (this.disabled()) return false;
    this.focus();
    return true;
  }

  protected toolName(tool: Exclude<EditorTool, '|'>): string {
    return this.i18n[`editor_${tool}`]();
  }

  protected active(tool: Exclude<EditorTool, '|'>): boolean {
    this._transactions();
    const editor = this._editor();
    return !!editor && !!this.definitions[tool].active?.(editor);
  }

  protected enabled(tool: Exclude<EditorTool, '|'>): boolean {
    this._transactions();
    const editor = this._editor();
    return (
      !!editor && !this.disabled() && !this.readonly() && this.definitions[tool].enabled(editor)
    );
  }

  protected run(tool: Exclude<EditorTool, '|'>, event?: Event): void {
    const editor = this._editor();
    if (!editor) return;
    if (tool === 'link') {
      this.openLinkForm(editor, event?.currentTarget);
      return;
    }
    this.definitions[tool].run(editor);
  }

  private openLinkForm(editor: Editor, anchor: EventTarget | null | undefined): void {
    const caret = editor.view.coordsAtPos(editor.state.selection.from);
    this.linkAnchor.set(
      anchor instanceof HTMLElement ? anchor : { x: caret.left, y: caret.bottom }
    );
    const input = this._linkInput()?.nativeElement;
    if (input) input.value = (editor.getAttributes('link')['href'] as string | undefined) ?? '';
    this.linkOpen.set(true);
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

  private toHtml(value: string): string {
    return flattenTables(this._markdown?.toHtml(value) ?? value);
  }

  private async loadMarkdown() {
    // The `catch` lets bundlers skip the package in apps that don't install it.
    return await import('@tiptap/markdown').catch((error: unknown) => {
      throw error;
    });
  }

  private async create(): Promise<void> {
    const creation = ++this._creation;
    const modules = await Promise.all([
      import('@tiptap/core'),
      import('@tiptap/starter-kit'),
      import('@tiptap/extensions'),
      this.format() === 'markdown' ? this.loadMarkdown() : null,
    ]).catch((error: unknown) => {
      console.error('jig-editor could not load Tiptap.', error);
      if (!this._destroyed && creation === this._creation) this.loadFailed.emit(error);
      return null;
    });
    if (!modules || this._destroyed || creation !== this._creation) return;
    const [core, starterKit, { Placeholder }, markdown] = modules;
    const { Editor, getHTMLFromFragment } = core;
    const { StarterKit } = starterKit;
    const format = markdown && createMarkdownFormat({ core, starterKit, markdown });
    this._markdown = format;
    this._editor()?.destroy();
    this._content().nativeElement.replaceChildren();
    this._emitted = this.value() ?? '';
    const editor = new Editor({
      element: this._content().nativeElement,
      extensions: [
        StarterKit.configure(starterKitOptions(this._features())),
        Placeholder.configure({ placeholder: () => this.placeholder() }),
      ],
      content: this.toHtml(this._emitted),
      editable: !this.disabled() && !this.readonly(),
      enableInputRules: this.markdownShortcuts(),
      // The paste rule of links turns pasted addresses into links, which isn't markdown.
      enablePasteRules: this.markdownShortcuts() || ['link'],
      editorProps: {
        attributes: {
          class: this.theme.class('editable'),
          role: 'textbox',
          'aria-multiline': 'true',
        },
        transformPastedHTML: flattenTables,
        handleDOMEvents: {
          // Skips ProseMirror, which would keep Escape from a surrounding dialog and Tab from moving the focus.
          keydown: (view, event) =>
            !view.composing &&
            (event.key === 'Escape' || (event.key === 'Tab' && !this.captureTab())),
        },
      },
      onTransaction: () => this._transactions.update(count => count + 1),
      onBlur: () => this.markTouched(),
      onUpdate: ({ editor: updated }) => {
        if (updated.isEmpty) this._emitted = '';
        else if (format) this._emitted = format.fromState(updated.state);
        else this._emitted = getHTMLFromFragment(keepSpaces(updated.state).content, updated.schema);
        this.value.set(this._emitted);
      },
    });
    this._editor.set(editor);
  }
}
