// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Serve a pasta dist/ do mesmo jeito que o GitHub Pages: dentro da base, com 404.html.
// Para usar outra porta: npm run preview -- 5000

import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_PORT = 4183;
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
};

const outputDirectory = fileURLToPath(new URL('../dist', import.meta.url));
const appConfig = JSON.parse(await readFile(new URL('../app.json', import.meta.url), 'utf8'));
const basePath = appConfig.expo.experiments.baseUrl;
const port = Number(process.argv[2] ?? DEFAULT_PORT);

async function isFile(path) {
  const info = await stat(path).catch(() => null);
  return info?.isFile() ?? false;
}

async function findPublishedFile(pathname) {
  const relativePath = normalize(decodeURIComponent(pathname.slice(basePath.length)));
  const candidates = [relativePath, `${relativePath}.html`, join(relativePath, 'index.html')];
  for (const candidate of candidates) {
    const path = join(outputDirectory, candidate);
    if (path.startsWith(outputDirectory) && (await isFile(path))) return path;
  }
  return null;
}

function send(response, status, path) {
  response.writeHead(status, { 'content-type': CONTENT_TYPES[extname(path)] ?? 'text/plain' });
  createReadStream(path).pipe(response);
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (!pathname.startsWith(`${basePath}/`)) {
    response.writeHead(302, { location: `${basePath}/` }).end();
    return;
  }
  const file = await findPublishedFile(pathname);
  if (file) send(response, 200, file);
  else send(response, 404, join(outputDirectory, '404.html'));
});

if (!(await isFile(join(outputDirectory, 'index.html')))) {
  console.error('A pasta dist/ está vazia. Rode "npm run build" antes.');
  process.exit(1);
}

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`A porta ${port} está em uso. Rode "npm run preview -- ${port + 1}".`);
  process.exit(1);
});

server.listen(port, () => {
  console.log(`Demonstração em http://localhost:${port}${basePath}/`);
});
