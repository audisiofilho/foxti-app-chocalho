// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TaskDecision } from '@/domain/agenda/task';
import type { CivilDate } from '@/domain/civil-date';
import type { Animal } from '@/domain/herd/animal';
import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { FarmSettings } from '@/domain/herd/farm-settings';
import type { HerdEvent } from '@/domain/herd/herd-event';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import type { Milking } from '@/domain/milk/milking';

import type { NotebookStore } from '../notebook-store';

const DATABASE_VERSION = 1;
const SETTINGS_KEY = 'farm';
const STORE_NAMES = ['settings', 'animals', 'events', 'decisions', 'milkings'] as const;

type StoreName = (typeof STORE_NAMES)[number];

/** Uma ordenha é um documento só, com a chave [dia, horário]: as chaves já saem em ordem de data. */
export async function openIndexedDbStore(name: string): Promise<NotebookStore> {
  const database = await openDatabase(name);
  return {
    read: (milkingsSince) => readNotebook(database, milkingsSince),
    save: (change) => write(database, (storeOf) => writeChange(storeOf, change)),
    replace: (notebook) =>
      write(database, (storeOf) => {
        eraseEverything(storeOf);
        writeChange(storeOf, notebook);
      }),
    erase: () => write(database, eraseEverything),
  };
}

function openDatabase(name: string): Promise<IDBDatabase> {
  const request = indexedDB.open(name, DATABASE_VERSION);
  request.onupgradeneeded = () => {
    const database = request.result;
    database.createObjectStore('settings');
    database.createObjectStore('animals', { keyPath: 'id' });
    database.createObjectStore('events', { keyPath: 'id' });
    database.createObjectStore('decisions', { keyPath: 'taskId' });
    database.createObjectStore('milkings', { keyPath: ['date', 'turn'] });
  };
  return resultOf(request);
}

async function readNotebook(
  database: IDBDatabase,
  milkingsSince?: CivilDate,
): Promise<HerdNotebook | null> {
  const transaction = database.transaction(STORE_NAMES, 'readonly');
  const readAll = <Item>(store: StoreName, range?: IDBKeyRange) =>
    resultOf<Item[]>(transaction.objectStore(store).getAll(range));
  const [settings, animals, events, decisions, milkings] = await Promise.all([
    resultOf<FarmSettings | undefined>(transaction.objectStore('settings').get(SETTINGS_KEY)),
    readAll<Animal>('animals'),
    readAll<HerdEvent>('events'),
    readAll<TaskDecision>('decisions'),
    readAll<Milking>(
      'milkings',
      milkingsSince ? IDBKeyRange.lowerBound([milkingsSince]) : undefined,
    ),
  ]);
  if (settings === undefined) return null;
  return {
    settings: { ...NEW_FARM_SETTINGS, ...settings },
    animals,
    events,
    decisions,
    milkings,
  };
}

type StoreOf = (name: StoreName) => IDBObjectStore;

function write(database: IDBDatabase, work: (storeOf: StoreOf) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAMES, 'readwrite');
    const fail = () => {
      reject(transaction.error ?? new Error('A gravação foi interrompida.'));
    };
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onabort = fail;
    transaction.onerror = fail;
    work((name) => transaction.objectStore(name));
  });
}

function writeChange(storeOf: StoreOf, change: NotebookChange): void {
  if (change.settings) storeOf('settings').put(change.settings, SETTINGS_KEY);
  change.removedEventIds?.forEach((id) => storeOf('events').delete(id));
  change.removedAnimalIds?.forEach((id) => storeOf('animals').delete(id));
  change.removedDecisionIds?.forEach((id) => storeOf('decisions').delete(id));
  change.animals?.forEach((animal) => storeOf('animals').put(animal));
  change.events?.forEach((event) => storeOf('events').put(event));
  change.decisions?.forEach((decision) => storeOf('decisions').put(decision));
  change.milkings?.forEach((milking) => storeOf('milkings').put(milking));
}

function eraseEverything(storeOf: StoreOf): void {
  STORE_NAMES.forEach((name) => storeOf(name).clear());
}

function resultOf<Result>(request: IDBRequest<Result>): Promise<Result> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error ?? new Error('A leitura foi interrompida.'));
    };
  });
}
