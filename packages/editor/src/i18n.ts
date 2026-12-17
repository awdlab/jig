import { computed, inject, type Signal } from '@angular/core';
import { I18n, registerTranslationNamespace } from '@awdlab/jig/i18n';

declare module '@awdlab/jig/i18n' {
  interface JigTranslationNamespaces {
    editor: EditorTranslations;
  }
}

/** The editor's own interface strings. */
export interface EditorTranslations {
  /** Accessible name of the toolbar. */
  toolbar: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  code: string;
  heading1: string;
  heading2: string;
  heading3: string;
  bulletList: string;
  orderedList: string;
  blockquote: string;
  codeBlock: string;
  horizontalRule: string;
  link: string;
  undo: string;
  redo: string;
  /** Accessible name of the link address field. */
  linkAddress: string;
  linkApply: string;
  linkRemove: string;
}

export const editorEn: EditorTranslations = {
  toolbar: 'Formatting',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  code: 'Inline code',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  blockquote: 'Quote',
  codeBlock: 'Code block',
  horizontalRule: 'Divider',
  link: 'Link',
  undo: 'Undo',
  redo: 'Redo',
  linkAddress: 'Link address',
  linkApply: 'Apply',
  linkRemove: 'Remove link',
};

export const editorDe: EditorTranslations = {
  toolbar: 'Formatierung',
  bold: 'Fett',
  italic: 'Kursiv',
  underline: 'Unterstrichen',
  strike: 'Durchgestrichen',
  code: 'Code',
  heading1: 'Überschrift 1',
  heading2: 'Überschrift 2',
  heading3: 'Überschrift 3',
  bulletList: 'Aufzählung',
  orderedList: 'Nummerierte Liste',
  blockquote: 'Zitat',
  codeBlock: 'Codeblock',
  horizontalRule: 'Trennlinie',
  link: 'Link',
  undo: 'Rückgängig',
  redo: 'Wiederholen',
  linkAddress: 'Link-Adresse',
  linkApply: 'Übernehmen',
  linkRemove: 'Link entfernen',
};

const EDITOR_LANGUAGES = {
  en: () => Promise.resolve(editorEn),
  de: () => Promise.resolve(editorDe),
};

/**
 * The editor strings in the active jig language, registered under the `editor` key. English
 * stands in until the language has loaded.
 */
export function injectEditorTranslations(): Signal<EditorTranslations> {
  registerTranslationNamespace('editor', EDITOR_LANGUAGES);
  const strings = inject(I18n, { optional: true })?.namespace('editor');
  return computed(() => strings?.() ?? editorEn);
}
