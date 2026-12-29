// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const NOTICE = '© 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.';

const lineComment = `// ${NOTICE}`;
const FIRST_LINE_BY_EXTENSION = {
  '.ts': lineComment,
  '.tsx': lineComment,
  '.js': lineComment,
  '.mjs': lineComment,
  '.mts': lineComment,
  '.css': `/* ${NOTICE} */`,
  '.sql': `-- ${NOTICE}`,
};

const IGNORED_DIRECTORIES = new Set([
  '.expo',
  '.git',
  'android',
  'dist',
  'ios',
  'node_modules',
  'playwright-report',
  'test-results',
]);

const GENERATED_FILES = new Set(['expo-env.d.ts']);

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

async function* findCodeFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRECTORIES.has(entry.name)) yield* findCodeFiles(path);
    } else if (extname(entry.name) in FIRST_LINE_BY_EXTENSION && !GENERATED_FILES.has(entry.name)) {
      yield path;
    }
  }
}

async function findFilesWithoutNotice() {
  const missing = [];
  for await (const path of findCodeFiles(projectRoot)) {
    const content = await readFile(path, 'utf8');
    const firstLine = FIRST_LINE_BY_EXTENSION[extname(path)];
    if (!content.startsWith(firstLine)) missing.push({ path, content, firstLine });
  }
  return missing;
}

const onlyCheck = process.argv.includes('--conferir');
const missing = await findFilesWithoutNotice();

if (onlyCheck && missing.length > 0) {
  console.error('Falta o aviso de direitos autorais em:');
  for (const { path } of missing) console.error(`  ${relative(projectRoot, path)}`);
  console.error('Rode "npm run avisos" para pôr o aviso.');
  process.exit(1);
}

if (!onlyCheck) {
  for (const { path, content, firstLine } of missing) {
    await writeFile(path, `${firstLine}\n\n${content}`);
    console.log(`Aviso posto em ${relative(projectRoot, path)}`);
  }
}

console.log('Avisos de direitos autorais em dia.');
