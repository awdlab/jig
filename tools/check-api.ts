import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import ts from 'typescript';

/**
 * Checks the inputs, models and outputs of all exported controls against the naming rules of
 * AGENTS.md, and keeps `public-api.txt` in step with them, so that every change of the public API
 * shows up in a diff. `--update` rewrites the file, unless a rule is broken or a new member lacks a test.
 */

const ROOT = join(import.meta.dirname, '..');
const CONTROLS = join(ROOT, 'packages/controls/src');
const THEMES = join(ROOT, 'packages/themes/src');
const REPORT = join(ROOT, 'tools/public-api.txt');
const UNTESTED = ' [untested]';

/** Members that break a naming rule on purpose, with the reason. */
const EXCEPTIONS: Record<string, string> = {
  'JigIcon.defaultIcon': 'names a registry key, not an icon slot',
  'JigInput.touch': 'part of the signal forms contract',
  'ValueControlBase.touch': 'part of the signal forms contract',
  'JigDialog.promptResult': 'published name',
  'TooltipTemplates.content': 'the selector itself, declared on the base class',
};

/** Theme templates that style a part of another control, which has the harness and the docs page. */
const SUB_PARTS = new Set([
  'api',
  'accordion-panel',
  'planner-header',
  'radio-group',
  'spin-buttons',
  'toolbar-region',
]);

type Member = {
  owner: string;
  selector: string;
  /** The folder of the control. */
  folder: string;
  kind: 'input' | 'model' | 'output';
  /** The property name. */
  name: string;
  /** The name to bind in a template. */
  binding: string;
  signature: string;
  node: ts.PropertyDeclaration;
};

function filesIn(directory: string, suffix: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: 'utf-8' })
    .filter(file => file.endsWith(suffix))
    .map(file => join(directory, file));
}

/** The files an entry point re-exports, directly or through other barrels. */
function exportedFiles(file: string): string[] {
  return [...readFileSync(file, 'utf-8').matchAll(/^export [^;]*?from '(\.[^']+)'/gm)].flatMap(
    m => {
      const target = join(dirname(file), m[1]!);
      const path = existsSync(`${target}.ts`) ? `${target}.ts` : join(target, 'index.ts');
      return existsSync(path) ? [path, ...exportedFiles(path)] : [];
    }
  );
}

function isPublic(node: ts.Node): boolean {
  const hidden = ts.canHaveModifiers(node)
    ? ts.getModifiers(node)?.some(m => /^(private|protected)$/.test(m.getText()))
    : false;
  return !hidden && !ts.getJSDocTags(node).some(tag => tag.tagName.text === 'internal');
}

function readMembers(file: string): Member[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf-8'),
    ts.ScriptTarget.Latest,
    true
  );
  const folder = relative(CONTROLS, file).split(sep)[0]!;
  return source.statements.filter(ts.isClassDeclaration).flatMap(cls => {
    if (!isPublic(cls)) return [];
    const decorator =
      ts
        .getDecorators(cls)
        ?.map(d => d.getText())
        .join() ?? '';
    const selector = /selector:\s*['"`]([^'"`]+)/.exec(decorator)?.[1] ?? '';
    return cls.members.filter(ts.isPropertyDeclaration).flatMap(node => {
      const call = node.initializer;
      if (!isPublic(node) || !call || !ts.isCallExpression(call)) return [];
      const callee = call.expression.getText();
      const kind = callee.replace('.required', '');
      if (kind !== 'input' && kind !== 'model' && kind !== 'output') return [];

      const name = node.name.getText();
      const options = call.arguments.find(ts.isObjectLiteralExpression)?.getText() ?? '';
      const binding = /alias:\s*'([^']+)'/.exec(options)?.[1] ?? name;
      const types = call.typeArguments?.map(t => t.getText()).join(', ');
      const args = call.arguments.map(a => a.getText()).join(', ');
      const signature = `${callee}${types ? `<${types}>` : ''}(${args})`
        .replace(/\/\/.*|\/\*[^]*?\*\//g, '')
        .replace(/\s+/g, ' ');
      return {
        owner: cls.name?.text ?? '',
        selector,
        folder,
        kind,
        name,
        binding,
        signature,
        node,
      };
    });
  });
}

function namingError({ owner, selector, kind, name, binding, signature, node }: Member) {
  if (`${owner}.${name}` in EXCEPTIONS) return null;
  if (!ts.getJSDocCommentsAndTags(node).length) return 'needs a TSDoc comment';
  if (kind === 'output') {
    return /(Change|ed|ing)$/.test(name)
      ? null
      : 'has to end in Change, a past participle or a present participle';
  }
  if (/.Icon$/.test(name)) return 'has to use `icon` as a prefix';
  if (/.Template$/.test(name)) return 'has to use `template` as a prefix';
  if (/^input(<boolean>)?\((true|false)/.test(signature) && !signature.includes('transform')) {
    return 'needs `transform: booleanAttribute`';
  }
  if (binding !== name) {
    const isSelector = selector.includes(`[${binding}]`);
    const suffix = name[0]!.toUpperCase() + name.slice(1);
    if (!isSelector && !binding.endsWith(suffix)) return `has to end its alias in \`${suffix}\``;
    if (!ts.getJSDocTags(node).some(tag => tag.tagName.text === 'alias')) {
      return `needs an \`@alias ${binding}\` tag`;
    }
  }
  return null;
}

/** The parts of a themed control that are missing. */
function missingParts(name: string): string[] {
  return [
    ...['base', 'nova', 'shade', 'material'].map(t => join(THEMES, t, name, 'index.ts')),
    join(ROOT, 'packages/playwright/src/components', `${name}.ts`),
    join(ROOT, 'apps/docs/src/app/docs/components', name, 'page.ts'),
  ].filter(file => !existsSync(file));
}

const tests = [...filesIn(join(ROOT, 'tests'), '.test.ts'), ...filesIn(CONTROLS, '.spec.ts')].map(
  file => readFileSync(file, 'utf-8')
);

/** Whether a test that uses the member's control mentions the member. */
function isTested({ owner, selector, folder, binding }: Member): boolean {
  const control = /jig[\w-]*/i.exec(selector)?.[0];
  const mention = new RegExp(`(?<![\\w-])${binding}(Change)?(?![\\w-])`);
  return tests.some(
    text =>
      mention.test(text) &&
      (!control || [control, owner, `'${folder}'`].some(name => text.includes(name)))
  );
}

const files = new Set(
  readdirSync(CONTROLS)
    .map(folder => join(CONTROLS, folder, 'index.ts'))
    .filter(existsSync)
    .flatMap(exportedFiles)
);
const members = [...files]
  .sort()
  .flatMap(readMembers)
  .sort((a, b) => a.owner.localeCompare(b.owner, 'en') || a.binding.localeCompare(b.binding, 'en'));
const update = process.argv.includes('--update');
const committed = existsSync(REPORT) ? readFileSync(REPORT, 'utf-8') : '';
const knownUntested = new Set(
  committed.split('\n').flatMap(l => (l.endsWith(UNTESTED) ? [l.split(':')[0]] : []))
);

const errors: string[] = [];
const lines = members.map(member => {
  const id = `${member.owner}.${member.binding}`;
  const error = namingError(member);
  if (error) errors.push(`${id} ${error}.`);
  const tested = isTested(member);
  if (!tested && !knownUntested.has(id)) errors.push(`${id} is not covered by any test.`);
  return `${id}: ${member.signature}${tested ? '' : UNTESTED}`;
});
const themed = readdirSync(join(THEMES, 'templates'), { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(CONTROLS, entry.name)))
  .map(entry => entry.name);
for (const folder of themed) {
  if (SUB_PARTS.has(folder)) continue;
  for (const file of missingParts(folder)) errors.push(`${folder} lacks ${relative(ROOT, file)}.`);
}

const report = `${lines.join('\n')}\n`;
if (update && !errors.length) {
  writeFileSync(REPORT, report);
} else if (!update && report !== committed) {
  errors.push(`${basename(REPORT)} is out of date. Run \`pnpm check:api --update\`.`);
}

console.log(errors.length ? errors.map(e => `✖ ${e}`).join('\n') : `✓ ${lines.length} members`);
process.exit(errors.length ? 1 : 0);
