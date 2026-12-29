// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { openIndexedDbStore } from './indexed-db/indexed-db-store';
import { createMemoryStore } from './memory-store';
import type { NotebookStore } from './notebook-store';

/** Navegador em modo restrito não deixa guardar nada. A demonstração abre mesmo assim. */
export async function openNotebookStore(): Promise<NotebookStore> {
  try {
    return await openIndexedDbStore('chocalho');
  } catch {
    return createMemoryStore();
  }
}
