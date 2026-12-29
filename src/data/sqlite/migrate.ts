// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createNotebook } from './migrations/001-notebook';
import type { SqlDatabase } from './sql-database';

/** Em ordem. Migração publicada não muda mais: o que mudar entra em uma nova, no fim. */
const MIGRATIONS: readonly string[] = [createNotebook];

export class NewerNotebookError extends Error {
  constructor(version: number) {
    super(`O caderno está na versão ${version}, mais nova do que este aplicativo conhece.`);
    this.name = 'NewerNotebookError';
  }
}

/** Traz o banco para a versão atual, aplicando só as migrações que faltam. */
export async function migrate(
  database: SqlDatabase,
  migrations: readonly string[] = MIGRATIONS,
): Promise<void> {
  const currentVersion = await readVersion(database);
  if (currentVersion > migrations.length) throw new NewerNotebookError(currentVersion);
  for (const [index, migration] of migrations.entries()) {
    const version = index + 1;
    if (version <= currentVersion) continue;
    await database.transaction(async () => {
      await database.execute(migration);
      await database.execute(`PRAGMA user_version = ${version}`);
    });
  }
}

export async function readVersion(database: SqlDatabase): Promise<number> {
  const [row] = await database.all<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}
