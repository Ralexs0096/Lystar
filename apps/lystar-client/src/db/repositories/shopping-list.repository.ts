import { and, eq, isNull, sql } from 'drizzle-orm';

import type { Db } from '../client';
import {
  shoppingListItems,
  shoppingLists,
  type ListStatus,
  type NewShoppingList,
  type NewShoppingListItem,
  type ShoppingList,
  type ShoppingListItem,
} from '../schema';

/**
 * Aggregated view of a list's real-time progress.
 *
 * - `totalSpent` counts `actual_price` for purchased items and
 *   `substitute_price` for substituted ones; out-of-stock and pending items
 *   contribute 0.
 * - `estimatedTotal` is the planned budget: the sum of `estimated_price`
 *   over every non-deleted item.
 */
export interface ListProgress {
  totalActiveCount: number;
  pendingCount: number;
  purchasedCount: number;
  outOfStockCount: number;
  substitutedCount: number;
  totalSpent: number;
  estimatedTotal: number;
}

export interface ListFilters {
  status?: ListStatus;
  assignedToUserId?: string;
}

/** Row-level data access for shopping lists and their items. */
export function createShoppingListRepository(db: Db) {
  return {
    getListById(id: string): ShoppingList | undefined {
      return db
        .select()
        .from(shoppingLists)
        .where(eq(shoppingLists.id, id))
        .get();
    },

    insertList(values: NewShoppingList): ShoppingList {
      const row = db.insert(shoppingLists).values(values).returning().get();
      if (!row) {
        throw new Error('Failed to insert shopping list');
      }
      return row;
    },

    updateList(
      id: string,
      patch: Partial<NewShoppingList>,
    ): ShoppingList | undefined {
      return db
        .update(shoppingLists)
        .set({ ...patch, syncStatus: 'pending' })
        .where(eq(shoppingLists.id, id))
        .returning()
        .get();
    },

    listLists(filters: ListFilters = {}): ShoppingList[] {
      const conditions = [isNull(shoppingLists.deletedAt)];
      if (filters.status) {
        conditions.push(eq(shoppingLists.status, filters.status));
      }
      if (filters.assignedToUserId) {
        conditions.push(
          eq(shoppingLists.assignedToUserId, filters.assignedToUserId),
        );
      }

      return db
        .select()
        .from(shoppingLists)
        .where(and(...conditions))
        .orderBy(shoppingLists.createdAt)
        .all();
    },

    getItemById(id: string): ShoppingListItem | undefined {
      return db
        .select()
        .from(shoppingListItems)
        .where(eq(shoppingListItems.id, id))
        .get();
    },

    insertItem(values: NewShoppingListItem): ShoppingListItem {
      const row = db
        .insert(shoppingListItems)
        .values(values)
        .returning()
        .get();
      if (!row) {
        throw new Error('Failed to insert shopping list item');
      }
      return row;
    },

    updateItem(
      id: string,
      patch: Partial<NewShoppingListItem>,
    ): ShoppingListItem | undefined {
      return db
        .update(shoppingListItems)
        .set({ ...patch, syncStatus: 'pending' })
        .where(eq(shoppingListItems.id, id))
        .returning()
        .get();
    },

    listItems(shoppingListId: string): ShoppingListItem[] {
      return db
        .select()
        .from(shoppingListItems)
        .where(
          and(
            eq(shoppingListItems.shoppingListId, shoppingListId),
            isNull(shoppingListItems.deletedAt),
          ),
        )
        .orderBy(shoppingListItems.createdAt)
        .all();
    },

    /** Single-pass aggregate over a list's non-deleted items. */
    getProgress(shoppingListId: string): ListProgress {
      const [row] = db
        .select({
          totalActiveCount: sql<number>`count(*)`,
          pendingCount: sql<number>`coalesce(sum(case when status = 'pending' then 1 else 0 end), 0)`,
          purchasedCount: sql<number>`coalesce(sum(case when status = 'purchased' then 1 else 0 end), 0)`,
          outOfStockCount: sql<number>`coalesce(sum(case when status = 'out_of_stock' then 1 else 0 end), 0)`,
          substitutedCount: sql<number>`coalesce(sum(case when status = 'substituted' then 1 else 0 end), 0)`,
          totalSpent: sql<number>`coalesce(sum(case
            when status = 'purchased' then coalesce(actual_price, 0)
            when status = 'substituted' then coalesce(substitute_price, 0)
            else 0
          end), 0)`,
          estimatedTotal: sql<number>`coalesce(sum(coalesce(estimated_price, 0)), 0)`,
        })
        .from(shoppingListItems)
        .where(
          and(
            eq(shoppingListItems.shoppingListId, shoppingListId),
            isNull(shoppingListItems.deletedAt),
          ),
        )
        .all();

      return {
        totalActiveCount: Number(row?.totalActiveCount ?? 0),
        pendingCount: Number(row?.pendingCount ?? 0),
        purchasedCount: Number(row?.purchasedCount ?? 0),
        outOfStockCount: Number(row?.outOfStockCount ?? 0),
        substitutedCount: Number(row?.substitutedCount ?? 0),
        totalSpent: Number(row?.totalSpent ?? 0),
        estimatedTotal: Number(row?.estimatedTotal ?? 0),
      };
    },
  };
}

export type ShoppingListRepository = ReturnType<
  typeof createShoppingListRepository
>;
