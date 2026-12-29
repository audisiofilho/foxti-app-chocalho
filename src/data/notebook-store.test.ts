// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import 'fake-indexeddb/auto';

import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';

import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import { applyChange, revertOf } from '@/domain/herd/notebook-change';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import { startMilking } from '@/domain/milk/milking';
import type { Milking } from '@/domain/milk/milking';
import { buildAnimal, buildEvent, day } from '@/testing/herd-builders';

import { openIndexedDbStore } from './indexed-db/indexed-db-store';
import { createMemoryStore } from './memory-store';
import type { NotebookStore } from './notebook-store';
import { NewerNotebookError, migrate, readVersion } from './sqlite/migrate';
import type { SqlDatabase, SqlValue } from './sqlite/sql-database';
import { createSqliteStore } from './sqlite/sqlite-store';

function openNodeDatabase(): SqlDatabase {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys = ON');
  return {
    execute: async (sql) => {
      database.exec(sql);
    },
    run: async (sql, values) => {
      database.prepare(sql).run(...values);
    },
    all: async <Row>(sql: string, values: readonly SqlValue[] = []) =>
      database
        .prepare(sql)
        .all(...values)
        .map((row) => ({ ...row })) as Row[],
    transaction: async (work) => {
      database.exec('BEGIN');
      try {
        await work();
        database.exec('COMMIT');
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

const morning: Milking = {
  ...startMilking(day('2026-06-10'), 'morning'),
  yields: [
    { animalId: 'mimosa', deciliters: 125, destination: 'tank' },
    { animalId: 'estrela', deciliters: 60, destination: 'discard' },
  ],
  skippedIds: ['garoa'],
};

const notebook: HerdNotebook = {
  settings: { ...NEW_FARM_SETTINGS, farmName: "Sítio Pau d'Arco" },
  animals: [
    buildAnimal(),
    buildAnimal({ id: 'estrela', name: 'Estrela', tag: '7' }),
    buildAnimal({ id: 'garoa', name: 'Garoa', bornOn: null, motherId: 'mimosa' }),
  ],
  events: [
    buildEvent('calving', '2026-01-01', { calves: [{ sex: 'female', animalId: 'garoa' }] }),
    buildEvent('treatment', '2026-06-08', { medicine: 'Pomada', withdrawalDays: 4 }),
  ],
  decisions: [{ taskId: 'dryOff:mimosa:2026-03-01', postponedTo: null }],
  milkings: [{ ...morning, date: day('2025-06-10') }, morning],
};

const inKeyOrder = ({ animals, events, decisions, milkings, settings }: HerdNotebook) => ({
  settings,
  animals: [...animals].sort((first, second) => first.id.localeCompare(second.id)),
  events: [...events].sort((first, second) => first.id.localeCompare(second.id)),
  decisions: [...decisions].sort((first, second) => first.taskId.localeCompare(second.taskId)),
  milkings: milkings
    .filter(({ yields, skippedIds }) => yields.length + skippedIds.length > 0)
    .sort((first, second) => first.date.localeCompare(second.date)),
});

const expectStored = async (store: NotebookStore, expected: HerdNotebook) => {
  const stored = await store.read();
  expect(stored && inKeyOrder(stored)).toEqual(inKeyOrder(expected));
};

let databaseCount = 0;
const stores: [string, () => Promise<NotebookStore>][] = [
  ['SQLite', () => createSqliteStore(openNodeDatabase())],
  ['IndexedDB', () => openIndexedDbStore(`teste-${++databaseCount}`)],
  ['memória', async () => createMemoryStore()],
];

describe.each(stores)('caderno guardado em %s', (_name, openStore) => {
  it('começa vazio', async () => {
    const store = await openStore();
    expect(await store.read()).toBeNull();
  });

  it('devolve tudo o que guardou, com acento, apóstrofo e a ordem das vacas', async () => {
    const store = await openStore();
    await store.replace(notebook);
    await expectStored(store, notebook);
  });

  it('lê só as ordenhas a partir do dia pedido', async () => {
    const store = await openStore();
    await store.replace(notebook);
    const recent = await store.read(day('2026-01-01'));
    expect(recent?.milkings).toEqual([morning]);
  });

  it('guarda a mudança do mesmo jeito que o caderno em memória, e desfaz', async () => {
    const store = await openStore();
    await store.replace(notebook);
    const change: NotebookChange = {
      settings: { ...notebook.settings, milkingsPerDay: 3 },
      animals: [buildAnimal({ name: 'Mimosa Velha' }), buildAnimal({ id: 'lua', name: 'Lua' })],
      events: [buildEvent('heat', '2026-06-09')],
      removedEventIds: ['mimosa-treatment-2026-06-08'],
      decisions: [{ taskId: 'dryOff:mimosa:2026-03-01', postponedTo: day('2026-06-12') }],
      milkings: [{ ...morning, skippedIds: [], yields: morning.yields.slice(0, 1) }],
    };
    await store.save(change);
    await expectStored(store, applyChange(notebook, change));
    await store.save(revertOf(notebook, change));
    await expectStored(store, notebook);
  });

  it('troca o caderno inteiro e apaga', async () => {
    const store = await openStore();
    await store.replace(notebook);
    const other = { ...notebook, animals: [buildAnimal({ id: 'nova' })], events: [], milkings: [] };
    await store.replace(other);
    await expectStored(store, other);
    await store.erase();
    expect(await store.read()).toBeNull();
  });
});

describe('banco do celular', () => {
  it('não grava metade da mudança quando algo falha no meio', async () => {
    const store = await createSqliteStore(openNodeDatabase());
    await store.replace(notebook);
    const eventOfNobody = buildEvent('heat', '2026-06-09', { animalId: 'ninguem' });
    const change = { animals: [buildAnimal({ name: 'Trocada' })], events: [eventOfNobody] };
    await expect(store.save(change)).rejects.toThrow();
    await expectStored(store, notebook);
  });

  it('aplica só as migrações que faltam e recusa banco mais novo', async () => {
    const database = openNodeDatabase();
    const first = 'CREATE TABLE one (id INTEGER)';
    await migrate(database, [first]);
    await migrate(database, [first, 'CREATE TABLE two (id INTEGER)']);
    expect(await readVersion(database)).toBe(2);
    await expect(migrate(database, [first])).rejects.toThrow(NewerNotebookError);
  });
});
