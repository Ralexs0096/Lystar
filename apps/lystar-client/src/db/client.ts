import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { runMigrations } from './migrate';
import * as schema from './schema';
import { ensureSeedData } from './seed';

function createDb() {
  const expoDb = openDatabaseSync('lystar.db');

  // SQLite leaves foreign keys off per connection; every connection must opt in.
  expoDb.execSync('PRAGMA foreign_keys = ON;');

  // The version store must exist before the migration runner reads it. It is
  // bootstrapped outside the migration list on purpose (see migrate.ts).
  expoDb.execSync(`
    CREATE TABLE IF NOT EXISTS sync_info (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  runMigrations(expoDb);

  const db = drizzle(expoDb, { schema });
  ensureSeedData(db);

  // Keep the raw handle for consumers that need the SQLite connection itself
  // (Drizzle Studio's Expo dev tools plugin); the drizzle wrapper hides it.
  // Assigned last so a failing migration leaves neither handle behind.
  _expoDb = expoDb;
  return db;
}

export type Db = ReturnType<typeof createDb>;

let _db: Db | undefined;
let _expoDb: SQLiteDatabase | undefined;

/**
 * Drizzle database over the local SQLite file.
 *
 * Opened lazily: expo-sqlite's web implementation starts its worker on a later
 * turn, so any sync call before that (including during module evaluation or
 * the first render) throws. Native platforms are unaffected — the first call
 * runs `PRAGMA foreign_keys`, the hand-rolled migrations, and seeding
 * synchronously before returning.
 *
 * The whole app should obtain the database from this function (or the
 * `src/db` barrel); nobody else calls `openDatabaseSync` or raw SQL.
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
