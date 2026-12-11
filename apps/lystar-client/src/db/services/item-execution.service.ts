import type { Db } from '../client';
import { newId, nowIso } from '../ids';
import { createCatalogRepository } from '../repositories/catalog.repository';
import { createPriceHistoryRepository } from '../repositories/price-history.repository';
import {
  createReconciliationRepository,
  type ReconciliationRepository,
} from '../repositories/reconciliation.repository';
import { createShoppingListRepository } from '../repositories/shopping-list.repository';
import type {
  NewPriceReconciliation,
  ReconciliationChangeType,
  ShoppingListItem,
} from '../schema';

export interface MarkPurchasedOptions {
  /** Omitted ⇒ defaults to the item's `estimated_price`. */
  actualPrice?: number;
  purchasedByUserId?: string | null;
}

export interface SubstituteItemInput {
  /** Substitute taken from the master catalog… */
  substituteProductId?: string | null;
  /** …or an ad-hoc replacement the shopper typed in. */
  substituteName?: string | null;
  substitutePrice: number;
  purchasedByUserId?: string | null;
}

type ReconciliationUpsert = Omit<
  Partial<NewPriceReconciliation>,
  'id' | 'shoppingListItemId' | 'changeType' | 'status' | 'syncStatus'
>;

/**
 * In-market execution: check off, override a mutable price, substitute, or
 * mark out of stock. Each action is one atomic transaction that keeps the
 * item row, the `price_history` ledger, and the `price_reconciliations`
 * queue consistent — while deliberately NOT touching
 * `products.reference_price` (that only happens on reconciliation approval).
 */
export function createItemExecutionService(db: Db) {
  const lists = createShoppingListRepository(db);
  const catalog = createCatalogRepository(db);
  const history = createPriceHistoryRepository(db);
  const reconciliations = createReconciliationRepository(db);

  function requireItem(itemId: string): ShoppingListItem {
    const item = lists.getItemById(itemId);
    if (!item || item.deletedAt) {
      throw new Error(`Shopping list item not found: ${itemId}`);
    }
    return item;
  }

  function recordPrice(
    item: ShoppingListItem,
    price: number,
    productId: string | null,
    recordedByUserId: string | null,
  ): void {
    history.insertEntry({
      id: newId(),
      productId,
      categoryId: item.categoryId,
      shoppingListId: item.shoppingListId,
      price,
      quantity: item.quantity,
      unit: item.unit,
      recordedAt: nowIso(),
      recordedByUserId,
      syncStatus: 'pending',
    });
  }

  function upsertPendingReconciliation(
    repo: ReconciliationRepository,
    item: ShoppingListItem,
    changeType: ReconciliationChangeType,
    values: ReconciliationUpsert,
  ): void {
    const existing = repo.findPendingForItem(item.id, changeType);
    if (existing) {
      // The shopper adjusted the same item again before resolving the queue:
      // refresh the open entry instead of piling up duplicates.
      repo.update(existing.id, values);
      return;
    }
    repo.insert({
      id: newId(),
      shoppingListItemId: item.id,
      changeType,
      status: 'pending',
      syncStatus: 'pending',
      ...values,
    });
  }

  return {
    /**
     * Checks the item off. `actual_price` defaults to `estimated_price`;
     * a differing price flags `is_price_modified`, logs the expense in
     * `price_history`, and opens a pending `price_change` reconciliation —
     * the catalog reference price is left untouched until approval.
     */
    markPurchased(
      itemId: string,
      options: MarkPurchasedOptions = {},
    ): ShoppingListItem {
      return db.transaction(() => {
        const item = requireItem(itemId);
        const actualPrice = options.actualPrice ?? item.estimatedPrice;
        const priceChanged =
          actualPrice != null && actualPrice !== item.estimatedPrice;
        const recordedByUserId = options.purchasedByUserId ?? null;

        const updated = lists.updateItem(itemId, {
          status: 'purchased',
          actualPrice: actualPrice ?? null,
          isPriceModified: priceChanged,
          purchasedAt: nowIso(),
          purchasedByUserId: recordedByUserId,
        });
        if (!updated) {
          throw new Error(`Shopping list item not found: ${itemId}`);
        }

        // A purchase with no known price anywhere cannot enter the ledger.
        if (actualPrice != null) {
          recordPrice(item, actualPrice, item.productId, recordedByUserId);
        }

        if (priceChanged) {
          upsertPendingReconciliation(
            reconciliations,
            item,
            'price_change',
            {
              productId: item.productId,
              oldPrice: item.estimatedPrice,
              newPrice: actualPrice,
            },
          );
        }

        return updated;
      });
    },

    /**
     * Marks the item out of stock: no expense, no `price_history` row, no
     * reconciliation, and zero contribution to `total_spent`. Any purchase
     * metadata from a previous check-off is cleared so the row matches its
     * status; already-written ledger/queue rows are append-only events and
     * stay untouched.
     */
    markOutOfStock(itemId: string): ShoppingListItem {
      return db.transaction(() => {
        requireItem(itemId);
        const updated = lists.updateItem(itemId, {
          status: 'out_of_stock',
          actualPrice: null,
          isPriceModified: false,
          purchasedAt: null,
          purchasedByUserId: null,
        });
        if (!updated) {
          throw new Error(`Shopping list item not found: ${itemId}`);
        }
        return updated;
      });
    },

    /**
     * Swaps the item for a replacement: records the substitute (catalog
     * product or ad-hoc name + price), logs the real expense, and opens a
     * pending `substitute_existing` / `substitute_new` reconciliation.
     */
    substituteItem(
      itemId: string,
      input: SubstituteItemInput,
    ): ShoppingListItem {
      if (typeof input.substitutePrice !== 'number' || input.substitutePrice < 0) {
        throw new Error('substitutePrice must be a non-negative number');
      }

      return db.transaction(() => {
        const item = requireItem(itemId);

        let substituteProductId: string | null = null;
        let substituteName: string | null =
          input.substituteName?.trim() || null;

        if (input.substituteProductId) {
          const product = catalog.getProductById(input.substituteProductId);
          if (!product || product.deletedAt) {
            throw new Error(`Product not found: ${input.substituteProductId}`);
          }
          substituteProductId = product.id;
          substituteName = substituteName ?? product.name;
        }

        if (!substituteProductId && !substituteName) {
          throw new Error(
            'substituteProductId or substituteName is required',
          );
        }

        const recordedByUserId = input.purchasedByUserId ?? null;
        const updated = lists.updateItem(itemId, {
          status: 'substituted',
          substituteProductId,
          substituteName,
          substitutePrice: input.substitutePrice,
          purchasedAt: nowIso(),
          purchasedByUserId: recordedByUserId,
        });
        if (!updated) {
          throw new Error(`Shopping list item not found: ${itemId}`);
        }

        recordPrice(
          item,
          input.substitutePrice,
          substituteProductId,
          recordedByUserId,
        );

        upsertPendingReconciliation(
          reconciliations,
          item,
          substituteProductId ? 'substitute_existing' : 'substitute_new',
          {
            productId: substituteProductId,
            oldPrice: item.estimatedPrice,
            newPrice: input.substitutePrice,
            suggestedName: substituteProductId ? null : substituteName,
            suggestedCategoryId: substituteProductId ? null : item.categoryId,
            suggestedUnit: substituteProductId ? null : item.unit,
          },
        );

        return updated;
      });
    },
  };
}

export type ItemExecutionService = ReturnType<
  typeof createItemExecutionService
>;
