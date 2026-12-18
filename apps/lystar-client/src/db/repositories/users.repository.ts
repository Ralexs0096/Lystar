import { asc, eq, isNull } from 'drizzle-orm';

import type { Db } from '../client';
import { users, type NewUser, type User } from '../schema';

/**
 * Row-level data access for users. No transactions here — services own
 * transaction boundaries and compose repositories freely.
 */
export function createUsersRepository(db: Db) {
  return {
    /**
     * The primary local profile: the first non-deleted user by creation
     * date. `seed.ts` guarantees one exists from the first database open
     * ("Usuario local"), so callers treat a missing row as a corrupted
     * install rather than creating a second user.
     */
    getPrimaryUser(): User | undefined {
      return db
        .select()
        .from(users)
        .where(isNull(users.deletedAt))
        .orderBy(asc(users.createdAt))
        .limit(1)
        .get();
    },

    getUserById(id: string): User | undefined {
      return db.select().from(users).where(eq(users.id, id)).get();
    },

    /** Patches the user and always flags it for backend sync. */
    updateUser(id: string, patch: Partial<NewUser>): User | undefined {
      return db
        .update(users)
        .set({ ...patch, syncStatus: 'pending' })
        .where(eq(users.id, id))
        .returning()
        .get();
    },
  };
}

export type UsersRepository = ReturnType<typeof createUsersRepository>;
