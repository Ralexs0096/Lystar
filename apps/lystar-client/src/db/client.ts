import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

function createDb() {
  return drizzle(openDatabaseSync('lystar.db'), { schema });
}

export type Db = ReturnType<typeof createDb>;

let _db: Db | undefined;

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
