import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { resolveWorkspaceDependencies } from './utils/resolve-workspace-dependencies';
import { themeReexports } from './utils/theme-reexports';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = path.join(__dirname, '..');

const projectRoot = path.join(repoRoot, 'packages', 'controls');
const distDir = path.join(projectRoot, 'dist');
const distPackageJsonPath = path.join(distDir, 'package.json');
const themesRoot = path.join(repoRoot, 'packages', 'themes');
const themesDist = path.join(themesRoot, 'dist');

if (!fs.existsSync(distPackageJsonPath)) {
  console.error(`dist/package.json not found at ${distPackageJsonPath}`);
  process.exit(1);
}
if (!fs.existsSync(themesDist)) {
  console.error(`jig-themes must be built first: ${themesDist} not found`);
  process.exit(1);
}

const packageJson = JSON.parse(fs.readFileSync(distPackageJsonPath, 'utf-8'));

const themesExports = JSON.parse(
  fs.readFileSync(path.join(themesRoot, 'package.json'), 'utf-8')
).exports;
const themesDistDirs = fs
  .readdirSync(themesDist, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name === 'index.js')
  .map(entry => path.relative(themesDist, entry.parentPath).split(path.sep).join('/'));

const stubs = themeReexports(themesExports, themesDistDirs);
for (const { dir, target } of stubs) {
  const stubDir = path.join(distDir, dir);
  fs.mkdirSync(stubDir, { recursive: true });
  const source = `export * from '${target}';\n`;
  fs.writeFileSync(path.join(stubDir, 'index.js'), source);
  fs.writeFileSync(path.join(stubDir, 'index.d.ts'), source);
}
packageJson.exports = {
  ...packageJson.exports,
  './themes': { types: './themes/index.d.ts', default: './themes/index.js' },
  './themes/*': { types: './themes/*/index.d.ts', default: './themes/*/index.js' },
  './custom-types': { types: './custom-types/index.d.ts', default: './custom-types/index.js' },
};
console.log(`Wrote ${stubs.length} theme re-export stubs`);

console.log(`Resolving workspace dependencies in ${distPackageJsonPath}`);
resolveWorkspaceDependencies(packageJson, repoRoot);
fs.writeFileSync(distPackageJsonPath, JSON.stringify(packageJson, null, 2), 'utf-8');

// dist/ is the published package root, so npm's always-included files must live there.
fs.copyFileSync(path.join(projectRoot, 'README.md'), path.join(distDir, 'README.md'));
fs.copyFileSync(path.join(repoRoot, 'LICENSE'), path.join(distDir, 'LICENSE'));
console.log('Done.');
