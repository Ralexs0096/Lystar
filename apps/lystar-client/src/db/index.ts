/**
 * The one import point for the local data layer (see
 * docs/app-drizzle-migration-pattern.md).
 *
 * Importing `getDb()` runs `PRAGMA foreign_keys`, the hand-rolled migrations,
 * and first-run seeding synchronously on first use — no CLI, no CI step.
 */
export { getDb } from './client';
export type { Db } from './client';

export * as schema from './schema';
export { createServices } from './services';
export type { Services } from './services';
export {
  DEFAULT_CATEGORIES,
  DEFAULT_LOCAL_USER_NAME,
  ensureSeedData,
} from './seed';
export { migrations } from './migrations';
export type { Migration } from './migrations';
export { runMigrations } from './migrate';
