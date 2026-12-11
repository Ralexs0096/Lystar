import { and, count, eq, isNull, sql } from 'drizzle-orm';

import type { Db } from '../client';
import {
  priceReconciliations,
  products,
  shoppingListItems,
  type NewPriceReconciliation,
  type PriceReconciliation,
  type ReconciliationChangeType,
  type ReconciliationStatus,
} from '../schema';

/** A pending reconciliation enriched with the names the dashboard displays. */
export interface ReconciliationDetail extends PriceReconciliation {
  /** Catalog name, suggested substitute name, or the item's custom name. */
  itemName: string | null;
  shoppingListId: string;
}

/** Row-level data access for the reconciliation queue. */
export function createReconciliationRepository(db: Db) {
  const detailSelection = {
    id: priceReconciliations.id,
    shoppingListItemId: priceReconciliations.shoppingListItemId,
    productId: priceReconciliations.productId,
    changeType: priceReconciliations.changeType,
    oldPrice: priceReconciliations.oldPrice,
    newPrice: priceReconciliations.newPrice,
    suggestedName: priceReconciliations.suggestedName,
    suggestedCategoryId: priceReconciliations.suggestedCategoryId,
    suggestedUnit: priceReconciliations.suggestedUnit,
    status: priceReconciliations.status,
    resolvedByUserId: priceReconciliations.resolvedByUserId,
    resolvedAt: priceReconciliations.resolvedAt,
    createdAt: priceReconciliations.createdAt,
    updatedAt: priceReconciliations.updatedAt,
    deletedAt: priceReconciliations.deletedAt,
    syncStatus: priceReconciliations.syncStatus,
    itemName: sql<string | null>`coalesce(${products.name}, ${priceReconciliations.suggestedName}, ${shoppingListItems.customName})`,
    shoppingListId: shoppingListItems.shoppingListId,
  };

  return {
    findById(id: string): PriceReconciliation | undefined {
      return db
        .select()
        .from(priceReconciliations)
        .where(eq(priceReconciliations.id, id))
        .get();
    },

    insert(
      values: NewPriceReconciliation,
    ): PriceReconciliation {
      const row = db
        .insert(priceReconciliations)
        .values(values)
        .returning()
        .get();
      if (!row) {
        throw new Error('Failed to insert price reconciliation');
      }
      return row;
    },

    /** Patches the reconciliation and always flags it for backend sync. */
    update(
      id: string,
      patch: Partial<NewPriceReconciliation>,
    ): PriceReconciliation | undefined {
      return db
        .update(priceReconciliations)
        .set({ ...patch, syncStatus: 'pending' })
        .where(eq(priceReconciliations.id, id))
        .returning()
        .get();
    },

    /**
     * The open queue entry for an item + change type, used to upsert instead
     * of duplicating when the shopper adjusts the same item twice.
     */
    findPendingForItem(
      shoppingListItemId: string,
      changeType: ReconciliationChangeType,
    ): PriceReconciliation | undefined {
      return db
        .select()
        .from(priceReconciliations)
        .where(
          and(
            eq(priceReconciliations.shoppingListItemId, shoppingListItemId),
            eq(priceReconciliations.changeType, changeType),
            eq(priceReconciliations.status, 'pending'),
            isNull(priceReconciliations.deletedAt),
          ),
        )
        .get();
    },

    listByStatus(status: ReconciliationStatus): ReconciliationDetail[] {
      return db
        .select(detailSelection)
        .from(priceReconciliations)
        .innerJoin(
          shoppingListItems,
          eq(
            shoppingListItems.id,
            priceReconciliations.shoppingListItemId,
          ),
        )
        .leftJoin(products, eq(products.id, priceReconciliations.productId))
        .where(
          and(
            eq(priceReconciliations.status, status),
            isNull(priceReconciliations.deletedAt),
          ),
        )
        .orderBy(priceReconciliations.createdAt)
        .all();
    },

    countByStatus(status: ReconciliationStatus): number {
      const [row] = db
        .select({ value: count() })
        .from(priceReconciliations)
        .where(
          and(
            eq(priceReconciliations.status, status),
            isNull(priceReconciliations.deletedAt),
          ),
        )
        .all();
      return Number(row?.value ?? 0);
    },
  };
}

export type ReconciliationRepository = ReturnType<
  typeof createReconciliationRepository
>;
