import type { Db } from '../client';
import { newId, nowIso } from '../ids';
import { createCatalogRepository } from '../repositories/catalog.repository';
import {
  createReconciliationRepository,
  type ReconciliationDetail,
} from '../repositories/reconciliation.repository';
import { createShoppingListRepository } from '../repositories/shopping-list.repository';
import type { PriceReconciliation } from '../schema';

export interface ApproveReconciliationOptions {
  resolvedByUserId?: string | null;
  /** For `substitute_new`: also insert the suggested product into the catalog. */
  saveToCatalog?: boolean;
}

export interface ResolveReconciliationOptions {
  resolvedByUserId?: string | null;
}

/**
 * Resolves the pending price/substitute queue that in-market price
 * overrides open. Approval writes back to `products`; dismissal treats the
 * observation as a one-off market fluctuation and preserves the catalog.
 */
export function createReconciliationService(db: Db) {
  const repo = createReconciliationRepository(db);
  const catalog = createCatalogRepository(db);
  const lists = createShoppingListRepository(db);

  function requirePending(id: string): PriceReconciliation {
    const reconciliation = repo.findById(id);
    if (!reconciliation || reconciliation.deletedAt) {
      throw new Error(`Reconciliation not found: ${id}`);
    }
    if (reconciliation.status !== 'pending') {
      throw new Error(`Reconciliation is not pending: ${id}`);
    }
    return reconciliation;
  }

  return {
    /** Home dashboard alert badge. */
    getPendingCount(): number {
      return repo.countByStatus('pending');
    },

    /** Pending queue with item/product names for the dashboard list. */
    getPending(): ReconciliationDetail[] {
      return repo.listByStatus('pending');
    },

    /**
     * Approves the observation:
     * - `price_change` / `substitute_existing`: writes `new_price` into
     *   `products.reference_price` (flagged `sync_status = 'pending'`).
     * - `substitute_new` with `saveToCatalog`: inserts a new product and
     *   backfills `shopping_list_items.substitute_product_id`.
     */
    approve(
      id: string,
      options: ApproveReconciliationOptions = {},
    ): PriceReconciliation {
      return db.transaction(() => {
        const reconciliation = requirePending(id);
        const resolvedAt = nowIso();

        const { changeType, productId, newPrice } = reconciliation;
        if (
          (changeType === 'price_change' ||
            changeType === 'substitute_existing') &&
          productId != null &&
          newPrice != null
        ) {
          const product = catalog.getProductById(productId);
          // Archived or since-deleted products are left as-is; the queue
          // entry still resolves.
          if (product && !product.deletedAt) {
            catalog.updateProduct(productId, { referencePrice: newPrice });
          }
        }

        if (
          reconciliation.changeType === 'substitute_new' &&
          options.saveToCatalog
        ) {
          const name = reconciliation.suggestedName?.trim();
          if (!name) {
            throw new Error(
              'Cannot save substitute to catalog without a suggested name',
            );
          }
          const product = catalog.insertProduct({
            id: newId(),
            name,
            categoryId: reconciliation.suggestedCategoryId ?? null,
            defaultUnit: reconciliation.suggestedUnit ?? null,
            referencePrice: reconciliation.newPrice,
            createdByUserId: options.resolvedByUserId ?? null,
            syncStatus: 'pending',
          });
          lists.updateItem(reconciliation.shoppingListItemId, {
            substituteProductId: product.id,
          });
        }

        const approved = repo.update(id, {
          status: 'approved',
          resolvedByUserId: options.resolvedByUserId ?? null,
          resolvedAt,
        });
        if (!approved) {
          throw new Error(`Reconciliation not found: ${id}`);
        }
        return approved;
      });
    },

    /**
     * Dismisses the observation as a one-off market fluctuation:
     * `products.reference_price` is deliberately preserved.
     */
    dismiss(
      id: string,
      options: ResolveReconciliationOptions = {},
    ): PriceReconciliation {
      return db.transaction(() => {
        requirePending(id);
        const dismissed = repo.update(id, {
          status: 'dismissed',
          resolvedByUserId: options.resolvedByUserId ?? null,
          resolvedAt: nowIso(),
        });
        if (!dismissed) {
          throw new Error(`Reconciliation not found: ${id}`);
        }
        return dismissed;
      });
    },
  };
}

export type ReconciliationService = ReturnType<
  typeof createReconciliationService
>;
