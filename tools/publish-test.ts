import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import type { AwesomePublishConfig } from 'awesome-publish';
import root from '../awesome-publish.config.ts';

// Publishes every package as `<version>-test.<id>` under the `test` dist-tag, with siblings pinned
// exactly so a test install never resolves a sibling to a stable release.
// Usage: node tools/publish-test.ts <id> [--dry-run]   (id: digits and dots, unique per run)

const [id] = process.argv.slice(2);
const dryRun = process.argv.includes('--dry-run');
if (!id || !/^\d+(\.\d+)*$/.test(id)) {
  console.error('Usage: node tools/publish-test.ts <id> [--dry-run]');
  process.exit(1);
}

if (!root.buildCommand) throw new Error('awesome-publish.config.ts has no buildCommand');

const repoRoot = path.join(fileURLToPath(new URL('.', import.meta.url)), '..');
const packagesDir = path.join(repoRoot, 'packages');

const packages = await Promise.all(
  fs
    .readdirSync(packagesDir)
    .filter(name => fs.existsSync(path.join(packagesDir, name, 'awesome-publish.config.ts')))
    .map(async name => {
      const dir = path.join(packagesDir, name);
      const configUrl = pathToFileURL(path.join(dir, 'awesome-publish.config.ts')).href;
      const config: AwesomePublishConfig = (await import(configUrl)).default;
      const manifestPath = path.join(dir, 'package.json');
      const source = fs.readFileSync(manifestPath, 'utf-8');
      const pkg = JSON.parse(source);
      return {
        dir,
        config,
        manifestPath,
        source,
        name: pkg.name as string,
        version: `${(pkg.version as string).split('-')[0]}-test.${id}`,
      };
    })
);
const versions = new Map(packages.map(p => [p.name, p.version]));

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf-8'));
const writeJson = (file: string, json: unknown) =>
  fs.writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);

try {
  // The build reads sibling versions from the source manifests, so they carry the test version first.
  for (const p of packages)
    writeJson(p.manifestPath, { ...readJson(p.manifestPath), version: p.version });
  execSync(root.buildCommand, { cwd: repoRoot, stdio: 'inherit' });

  for (const p of packages) {
    const publishDir = p.config.publishDir ? path.join(p.dir, p.config.publishDir) : p.dir;
    const manifestPath = path.join(publishDir, 'package.json');
    const manifest = readJson(manifestPath);
    manifest.version = p.version;
    for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
      for (const dep of Object.keys(manifest[field] ?? {})) {
        const pinned = versions.get(dep);
        if (pinned) manifest[field][dep] = pinned;
      }
    }
    delete manifest.scripts;
    delete manifest.devDependencies;
    if (!p.config.publishDir) manifest.files = p.config.publishFiles;
    writeJson(manifestPath, manifest);

    console.log(`Publishing ${p.name}@${p.version}`);
    execSync(
      `npm publish --tag test --access public --provenance=false${dryRun ? ' --dry-run' : ''}`,
      { cwd: publishDir, stdio: 'inherit' }
    );
  }
} finally {
  for (const p of packages) fs.writeFileSync(p.manifestPath, p.source);
}
