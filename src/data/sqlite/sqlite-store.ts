// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { TaskDecision } from '@/domain/agenda/task';
import type { CivilDate } from '@/domain/civil-date';
import type { Animal } from '@/domain/herd/animal';
import { NEW_FARM_SETTINGS } from '@/domain/herd/farm-settings';
import type { FarmSettings } from '@/domain/herd/farm-settings';
import type { HerdEvent } from '@/domain/herd/herd-event';
import type { HerdNotebook } from '@/domain/herd/herd-notebook';
import type { NotebookChange } from '@/domain/herd/notebook-change';
import type { MilkDestination, Milking, Turn } from '@/domain/milk/milking';

import type { NotebookStore } from '../notebook-store';
import { migrate } from './migrate';
import type { SqlDatabase } from './sql-database';
import * as statements from './statements';

const BEFORE_ANY_MILKING = '0000-00-00';

type EventRow = Pick<HerdEvent, 'id' | 'animalId' | 'type' | 'date'> & { details: string };
type MilkingEntry = [
  position: number,
  animalId: string,
  deciliters: number | null,
  destination: MilkDestination | null,
];

export async function createSqliteStore(database: SqlDatabase): Promise<NotebookStore> {
  await migrate(database);
  return {
    read: (milkingsSince) => readNotebook(database, milkingsSince),
    save: (change) => database.transaction(() => writeChange(database, change)),
    replace: (notebook) =>
      database.transaction(async () => {
        await database.execute(statements.ERASE_EVERYTHING);
        await writeChange(database, notebook);
      }),
    erase: () => database.transaction(() => database.execute(statements.ERASE_EVERYTHING)),
  };
}

async function readNotebook(
  database: SqlDatabase,
  milkingsSince: string = BEFORE_ANY_MILKING,
): Promise<HerdNotebook | null> {
  const [settingsRow] = await database.all<{ content: string }>(statements.SELECT_SETTINGS);
  if (settingsRow === undefined) return null;
  const eventRows = await database.all<EventRow>(statements.SELECT_EVENTS);
  const milkingRows = await database.all<{ date: CivilDate; turn: Turn; entries: string }>(
    statements.SELECT_MILKINGS,
    [milkingsSince],
  );
  return {
    settings: { ...NEW_FARM_SETTINGS, ...(JSON.parse(settingsRow.content) as FarmSettings) },
    animals: await database.all<Animal>(statements.SELECT_ANIMALS),
    events: eventRows.map(
      ({ details, ...row }) => ({ ...row, ...JSON.parse(details) }) as HerdEvent,
    ),
    decisions: await database.all<TaskDecision>(statements.SELECT_DECISIONS),
    milkings: milkingRows.map(({ date, turn, entries }) => ({
      date,
      turn,
      ...readEntries(JSON.parse(entries) as MilkingEntry[]),
    })),
  };
}

async function writeChange(database: SqlDatabase, change: NotebookChange): Promise<void> {
  const writeList = async (statement: string, items: readonly unknown[] = []) => {
    if (items.length > 0) await database.run(statement, [JSON.stringify(items)]);
  };
  if (change.settings) {
    await database.run(statements.UPSERT_SETTINGS, [JSON.stringify(change.settings)]);
  }
  await writeList(statements.DELETE_EVENTS, change.removedEventIds);
  await writeList(statements.DELETE_ANIMALS, change.removedAnimalIds);
  await writeList(statements.DELETE_DECISIONS, change.removedDecisionIds);
  await writeList(statements.UPSERT_ANIMALS, change.animals);
  await writeList(statements.UPSERT_EVENTS, change.events?.map(toEventRow));
  await writeList(statements.UPSERT_DECISIONS, change.decisions);
  for (const { date, turn } of change.milkings ?? []) {
    await database.run(statements.DELETE_MILKING_ENTRIES, [date, turn]);
  }
  await writeList(statements.INSERT_MILKING_ENTRIES, change.milkings?.flatMap(toEntryRows));
}

function toEventRow({ id, animalId, type, date, ...details }: HerdEvent): EventRow {
  return { id, animalId, type, date, details: JSON.stringify(details) };
}

function toEntryRows({ date, turn, yields, skippedIds }: Milking) {
  return [
    ...yields.map(({ animalId, deciliters, destination }) => [animalId, deciliters, destination]),
    ...skippedIds.map((animalId) => [animalId, null, null]),
  ].map((entry, position) => [date, turn, position, ...entry]);
}

function readEntries(entries: MilkingEntry[]): Pick<Milking, 'yields' | 'skippedIds'> {
  const inOrder = entries.sort(([first], [second]) => first - second);
  return {
    yields: inOrder.flatMap(([, animalId, deciliters, destination]) =>
      deciliters === null || destination === null ? [] : [{ animalId, deciliters, destination }],
    ),
    skippedIds: inOrder.flatMap(([, animalId, deciliters]) =>
      deciliters === null ? [animalId] : [],
    ),
  };
}
