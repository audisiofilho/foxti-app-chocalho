// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CivilDate } from '@/domain/civil-date';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import type { NotebookChange } from '@/domain/herd/notebook-change';

/** Onde o caderno fica guardado: SQLite no celular, IndexedDB no navegador. */
export interface NotebookStore {
  /** O caderno, com as ordenhas a partir do dia pedido. Nulo se ainda não existe. */
  read(milkingsSince?: CivilDate): Promise<HerdNotebook | null>;
  /** Grava tudo ou nada. */
  save(change: NotebookChange): Promise<void>;
  /** Apaga o que houver e grava este caderno no lugar. */
  replace(notebook: HerdNotebook): Promise<void>;
  erase(): Promise<void>;
}

export class NotebookStoreError extends Error {
  constructor(cause: unknown) {
    super('Não foi possível guardar no aparelho.', { cause });
    this.name = 'NotebookStoreError';
  }
}
