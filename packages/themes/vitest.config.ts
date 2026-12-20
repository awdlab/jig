import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const src = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@awdlab\/jig-themes$/, replacement: `${src}/index.ts` },
      { find: /^@awdlab\/jig-themes\/(.*)$/, replacement: `${src}/$1/index.ts` },
    ],
  },
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
  },
});
