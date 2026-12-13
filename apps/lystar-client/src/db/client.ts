import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import * as schema from './schema';

function createDb() {
  const expoDb = openDatabaseSync('lystar.db');
  // Keep the raw handle for consumers that need the SQLite connection itself
  // (Drizzle Studio's Expo dev tools plugin); the drizzle wrapper hides it.
  _expoDb = expoDb;
  return drizzle(expoDb, { schema });
}

export type Db = ReturnType<typeof createDb>;

let _db: Db | undefined;
let _expoDb: SQLiteDatabase | undefined;

/**
 * Drizzle database over the local SQLite file.
 *
 * Opened lazily: expo-sqlite's web implementation starts its worker on a later
 * turn, so any sync call before that (including during module evaluation or
 * the first render) throws. Native platforms are unaffected.
 */
export function getDb(): Db {
  if (!_db) {
    _db = createDb();
  }
  return _db;
}

/**
 * Raw expo-sqlite handle behind getDb(), for consumers that need the
 * SQLiteDatabase itself instead of the drizzle wrapper.
 *
 * Same lazy-init contract as getDb(): calling this opens the database if it
 * is not open yet.
 */
export function getExpoSqliteDb(): SQLiteDatabase {
  if (!_expoDb) {
    getDb();
  }
  return _expoDb!;
}
