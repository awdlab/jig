import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';

// `ng serve` inlines source maps into every file, which slows each of the thousands of e2e page loads down.
const root = join(import.meta.dirname, '../apps/test-wrapper/dist/test-wrapper/browser');
const index = join(root, 'index.html');
const port = 4222;

const contentTypes: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function resolveFile(url: string): string | null {
  const { pathname } = new URL(url, 'http://localhost');
  // Extensionless paths are client-side routes such as `/leaks`.
  if (!extname(pathname)) return index;
  const file = join(root, pathname);
  return file.startsWith(root + sep) && statSync(file, { throwIfNoEntry: false })?.isFile()
    ? file
    : null;
}

const server = createServer((request, response) => {
  const file = resolveFile(request.url ?? '/');
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': contentTypes[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-cache',
  });
  createReadStream(file).pipe(response);
});
// Requests sent while an idle connection is being closed get lost on their way out of Docker.
server.keepAliveTimeout = 0;
server.listen(port, '0.0.0.0', () => console.log(`Test wrapper on http://localhost:${port}`));
