// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BANNER = '/*! © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE. */\n';

const NOT_FOUND_TITLE = 'Página não encontrada | Chocalho';

const outputDirectory = fileURLToPath(new URL('../dist', import.meta.url));

// O GitHub Pages mostra o 404.html quando não acha o endereço pedido. O Expo gera essa página com
// outro nome e sem título.
async function createNotFoundPage() {
  const page = await readFile(join(outputDirectory, '+not-found.html'), 'utf8');
  const titled = page.replace('<head>', `<head><title>${NOT_FOUND_TITLE}</title>`);
  await writeFile(join(outputDirectory, '404.html'), titled);
}

// O Expo também grava as abas em uma pasta com o nome do grupo, que ninguém acessa.
async function removeUnusedPages() {
  const unused = (await readdir(outputDirectory)).filter((name) => /^[(+]/.test(name));
  for (const name of unused) await rm(join(outputDirectory, name), { recursive: true });
}

// Sem este arquivo, o GitHub Pages ignora a pasta _expo, por causa do sublinhado no nome.
async function disableJekyll() {
  await writeFile(join(outputDirectory, '.nojekyll'), '');
}

async function signPublishedCode() {
  const staticDirectory = join(outputDirectory, '_expo', 'static');
  const entries = await readdir(staticDirectory, { recursive: true });
  const codeFiles = entries.filter((path) => ['.js', '.css'].includes(extname(path)));
  for (const path of codeFiles) {
    const file = join(staticDirectory, path);
    const content = await readFile(file, 'utf8');
    if (!content.startsWith(BANNER)) await writeFile(file, BANNER + content);
  }
  return codeFiles.length;
}

await createNotFoundPage();
await removeUnusedPages();
await disableJekyll();
const signedFiles = await signPublishedCode();
console.log(`Demonstração pronta em dist/ (${signedFiles} arquivos de código com o aviso).`);
