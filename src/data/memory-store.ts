// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { applyChange } from '@/domain/herd/notebook-change';

import type { NotebookStore } from './notebook-store';

/** Reserva para o navegador que não deixa guardar nada: a demonstração abre e vale até fechar. */
export function createMemoryStore(): NotebookStore {
  let notebook: HerdNotebook | null = null;
  return {
    read: async (milkingsSince) =>
      notebook && {
        ...notebook,
        milkings: notebook.milkings.filter(({ date }) => !milkingsSince || date >= milkingsSince),
      },
    save: async (change) => {
      if (notebook) notebook = applyChange(notebook, change);
    },
    replace: async (newNotebook) => {
      notebook = newNotebook;
    },
    erase: async () => {
      notebook = null;
    },
  };
}
