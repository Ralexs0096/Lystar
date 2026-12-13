import { count } from 'drizzle-orm';

import type { Db } from './client';
import { newId } from './ids';
import { categories, users } from './schema';

export interface SeedCategory {
  name: string;
  icon: string;
  color: string;
}

/**
 * Default category taxonomy for a fresh install. Seeded only when the
 * `categories` table is empty so user-deleted seeds never resurrect.
 */
export const DEFAULT_CATEGORIES: SeedCategory[] = [
  { name: 'Carnes y Embutidos', icon: '🥩', color: '#E5484D' },
  { name: 'Granos Básicos', icon: '🌾', color: '#F5A623' },
  { name: 'Verduras y Frutas', icon: '🥦', color: '#30A46C' },
  { name: 'Lácteos y Huevos', icon: '🥚', color: '#3B82F6' },
  { name: 'Abarrotes', icon: '🛒', color: '#8B5CF6' },
  { name: 'Hogar y Aseo', icon: '🧼', color: '#06B6D4' },
];

/** Fallback profile so single-device offline usage needs no server auth. */
export const DEFAULT_LOCAL_USER_NAME = 'Usuario local';

/**
 * Idempotently seeds the rows a fresh install needs to be usable offline.
 * Runs once per database open, after migrations (see `client.ts`).
 */
export function ensureSeedData(db: Db): void {
  db.transaction(() => {
    const [categoryCount] = db
      .select({ value: count() })
      .from(categories)
      .all();
    if ((categoryCount?.value ?? 0) === 0) {
      db.insert(categories)
        .values(
          DEFAULT_CATEGORIES.map((category, sortOrder) => ({
            id: newId(),
            name: category.name,
            icon: category.icon,
            color: category.color,
            sortOrder,
          })),
        )
        .run();
    }

    const [userCount] = db.select({ value: count() }).from(users).all();
    if ((userCount?.value ?? 0) === 0) {
      db.insert(users)
        .values({ id: newId(), name: DEFAULT_LOCAL_USER_NAME })
        .run();
    }
  });
}
