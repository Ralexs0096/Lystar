import { eq } from 'drizzle-orm';

import type { Db } from '../client';
import { appSettings, type AppSetting } from '../schema';

/**
 * Row-level data access for the `app_settings` key/value store. No
 * transactions here — services own transaction boundaries and compose
 * repositories freely.
 */
export function createAppSettingsRepository(db: Db) {
  return {
    getSetting(key: string): string | undefined {
      const row = db
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, key))
        .get();
      return row?.value;
    },

    /** Insert-or-update a preference value by key. */
    upsertSetting(key: string, value: string): AppSetting {
      const row = db
        .insert(appSettings)
        .values({ key, value })
        .onConflictDoUpdate({ target: appSettings.key, set: { value } })
        .returning()
        .get();
      if (!row) {
        throw new Error(`Failed to upsert app setting: ${key}`);
      }
      return row;
    },
  };
}

export type AppSettingsRepository = ReturnType<
  typeof createAppSettingsRepository
>;
