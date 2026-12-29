// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { NotebookStore } from './notebook-store';
import { openExpoDatabase } from './sqlite/expo-database';
import { createSqliteStore } from './sqlite/sqlite-store';

export async function openNotebookStore(): Promise<NotebookStore> {
  return createSqliteStore(await openExpoDatabase('chocalho.db'));
}
