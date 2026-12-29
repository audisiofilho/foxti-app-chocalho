// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { openDatabaseAsync } from 'expo-sqlite';

import type { SqlDatabase } from './sql-database';

export async function openExpoDatabase(name: string): Promise<SqlDatabase> {
  const database = await openDatabaseAsync(name);
  await database.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  return {
    execute: (sql) => database.execAsync(sql),
    run: async (sql, values) => {
      await database.runAsync(sql, [...values]);
    },
    all: <Row>(sql: string, values: readonly (string | number | null)[] = []) =>
      database.getAllAsync<Row>(sql, [...values]),
    transaction: (work) => database.withTransactionAsync(work),
  };
}
