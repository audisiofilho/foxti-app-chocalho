// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it, vi } from 'vitest';

import { createMemoryStore } from '@/data/memory-store';
import type { NotebookStore } from '@/data/notebook-store';
import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { buildAnimal, buildEvent, day } from '@/testing/herd-builders';

import { createNotebookKeeper } from './notebook-keeper';
import type { NotebookKeeper } from './notebook-keeper';

const notebook: HerdNotebook = {
  settings: { ...NEW_FARM_SETTINGS, farmName: 'Boa Vista' },
  animals: [buildAnimal()],
  events: [],
  decisions: [],
  milkings: [],
};

const heat = buildEvent('heat', '2026-06-01');
const since = day('2026-01-01');

const openKeeper = async (store: NotebookStore): Promise<NotebookKeeper> => {
  const keeper = createNotebookKeeper(async () => store, since);
  await keeper.load();
  return keeper;
};

const notebookIn = ({ state }: NotebookKeeper) =>
  state.status === 'ready' ? state.notebook : null;

describe('guardião do caderno', () => {
  it('pede para começar quando não há caderno, e abre o que foi escolhido', async () => {
    const keeper = await openKeeper(createMemoryStore());
    expect(keeper.state.status).toBe('blank');
    keeper.replace(notebook);
    expect(notebookIn(keeper)).toEqual(notebook);
  });

  it('mostra a mudança antes de gravar e avisa quem está olhando', async () => {
    const store = createMemoryStore();
    await store.replace(notebook);
    const keeper = await openKeeper(store);
    const listener = vi.fn();
    keeper.subscribe(listener);
    keeper.save({ events: [heat] });
    expect(notebookIn(keeper)?.events).toEqual([heat]);
    expect(listener).toHaveBeenCalledTimes(1);
    await keeper.whenSaved();
    expect((await store.read())?.events).toEqual([heat]);
  });

  it('desfaz com o que a própria gravação devolveu', async () => {
    const store = createMemoryStore();
    await store.replace(notebook);
    const keeper = await openKeeper(store);
    const undo = keeper.save({ events: [heat] });
    keeper.save(undo);
    await keeper.whenSaved();
    expect((await store.read())?.events).toEqual([]);
  });

  it('volta para o que está guardado quando a gravação falha', async () => {
    const store = createMemoryStore();
    await store.replace(notebook);
    const fullDevice = { ...store, save: () => Promise.reject(new Error('sem espaço')) };
    const keeper = await openKeeper(fullDevice);
    keeper.save({ events: [heat] });
    await keeper.whenSaved();
    expect(keeper.state).toEqual({ status: 'ready', notebook, hasSaveFailed: true });
  });

  it('diz que não abriu e deixa tentar de novo', async () => {
    const openStore = vi
      .fn<() => Promise<NotebookStore>>()
      .mockRejectedValueOnce(new Error('banco ocupado'))
      .mockResolvedValueOnce(createMemoryStore());
    const keeper = createNotebookKeeper(openStore, since);
    await keeper.load();
    expect(keeper.state.status).toBe('failed');
    await keeper.load();
    expect(keeper.state.status).toBe('blank');
  });
});
