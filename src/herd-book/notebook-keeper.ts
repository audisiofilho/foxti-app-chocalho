// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { NotebookStore } from '@/data/notebook-store';
import type { CivilDate } from '@/domain/civil-date';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { applyChange, revertOf } from '@/domain/herd/notebook-change';
import type { NotebookChange } from '@/domain/herd/notebook-change';

export type KeeperState =
  | { status: 'loading' }
  /** Primeira abertura: ainda não há caderno. */
  | { status: 'blank' }
  | { status: 'ready'; notebook: HerdNotebook; hasSaveFailed: boolean }
  | { status: 'failed' };

/** Guarda o caderno aberto. A tela muda na hora e a gravação segue atrás, uma de cada vez. */
export interface NotebookKeeper {
  readonly state: KeeperState;
  subscribe(listener: () => void): () => void;
  load(): Promise<void>;
  /** Devolve a mudança que desfaz esta. */
  save(change: NotebookChange): NotebookChange;
  replace(notebook: HerdNotebook): void;
  erase(): void;
  /** O caderno inteiro, com as ordenhas antigas que não ficam na memória. */
  readEverything(): Promise<HerdNotebook | null>;
  whenSaved(): Promise<void>;
}

export function createNotebookKeeper(
  openStore: () => Promise<NotebookStore>,
  milkingsSince: CivilDate,
): NotebookKeeper {
  let state: KeeperState = { status: 'loading' };
  let opening: Promise<NotebookStore> | null = null;
  let pendingWork: Promise<void> = Promise.resolve();
  const listeners = new Set<() => void>();

  const store = () => (opening ??= openStore());

  function setState(next: KeeperState): void {
    state = next;
    listeners.forEach((listener) => {
      listener();
    });
  }

  function show(notebook: HerdNotebook | null, hasSaveFailed = false): void {
    setState(notebook ? { status: 'ready', notebook, hasSaveFailed } : { status: 'blank' });
  }

  async function readRecent(): Promise<HerdNotebook | null> {
    return (await store()).read(milkingsSince);
  }

  /** Se não gravou, a tela volta para o que está guardado: melhor faltar do que mentir. */
  function enqueue(work: (opened: NotebookStore) => Promise<void>): void {
    pendingWork = pendingWork
      .then(async () => work(await store()))
      .catch(async () => {
        show(await readRecent().catch(() => null), true);
      });
  }

  return {
    get state() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async load() {
      setState({ status: 'loading' });
      try {
        show(await readRecent());
      } catch {
        opening = null;
        setState({ status: 'failed' });
      }
    },
    save(change) {
      if (state.status !== 'ready') return {};
      const undo = revertOf(state.notebook, change);
      show(applyChange(state.notebook, change));
      enqueue((opened) => opened.save(change));
      return undo;
    },
    replace(notebook) {
      show(notebook);
      enqueue((opened) => opened.replace(notebook));
    },
    erase() {
      show(null);
      enqueue((opened) => opened.erase());
    },
    async readEverything() {
      await pendingWork;
      return (await store()).read();
    },
    whenSaved: () => pendingWork,
  };
}
