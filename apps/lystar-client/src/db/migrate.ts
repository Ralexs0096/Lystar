import type { SQLiteDatabase } from 'expo-sqlite';

import { migrations } from './migrations';

/**
 * Version-aware migration runner. Everything is synchronous because it runs
 * the first time the database is opened, on-device, with no CLI and no CI
 * step (see docs/app-drizzle-migration-pattern.md).
 *
 * Semantics:
 * - The current version is read once, before anything runs.
 * - Each migration bumps the version individually after it succeeds, so a
 *   crash mid-sequence resumes exactly where it left off.
 * - "already exists" / "duplicate column" errors are swallowed (tolerates
 *   partially-applied or drifted schemas); everything else rethrows and
 *   aborts startup.
 */
const VERSION_KEY = 'db_version';

export function getCurrentVersion(db: SQLiteDatabase): number {
  const result = db.getFirstSync('SELECT value FROM sync_info WHERE key = ?', [
    VERSION_KEY,
  ]) as { value?: string } | null | undefined;

  if (!result?.value) {
    return 0;
  }
  const parsed = Number.parseInt(result.value, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function setVersion(db: SQLiteDatabase, version: number): void {
  db.runSync(
    'INSERT OR REPLACE INTO sync_info (key, value) VALUES (?, ?)',
    [VERSION_KEY, String(version)],
  );
}

export function runMigrations(db: SQLiteDatabase): void {
  const currentVersion = getCurrentVersion(db);
  const pending = migrations
    .filter((migration) => migration.version > currentVersion)
    .sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    console.log(
      `Running migration v${migration.version}: ${migration.description}`,
    );
    try {
      db.execSync(migration.up);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (
        message.includes('duplicate column name') ||
        message.includes('already exists')
      ) {
        console.log(
          `Migration v${migration.version}: some objects already exist, continuing`,
        );
      } else {
        throw error;
      }
    }
    setVersion(db, migration.version);
  }
}
