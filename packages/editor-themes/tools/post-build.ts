import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const projectRoot = path.join(fileURLToPath(new URL('.', import.meta.url)), '..');

// Declaration-only files are not emitted by tsc, so they have to be copied over.
fs.copyFileSync(
  path.join(projectRoot, 'src/typed.d.ts'),
  path.join(projectRoot, 'dist/typed.d.ts')
);
