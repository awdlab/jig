import fs from 'fs';

// @awdlab/jig depends on these, so on 0.0.x their releases only reach consumers through a jig release.
const NEEDS_JIG = ['@awdlab/jig-themes', '@awdlab/jig-custom-types'];

let failed = false;
for (const file of process.argv.slice(2)) {
  const frontMatter = fs.readFileSync(file, 'utf-8').split(/^---\s*$/m)[1] ?? '';
  const packages = [...frontMatter.matchAll(/^\s*['"]([^'"]+)['"]\s*:/gm)].map(m => m[1]);
  if (packages.some(p => NEEDS_JIG.includes(p!)) && !packages.includes('@awdlab/jig')) {
    console.log(
      `::error file=${file}::A changeset that bumps jig-themes or jig-custom-types must also bump @awdlab/jig.`
    );
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
