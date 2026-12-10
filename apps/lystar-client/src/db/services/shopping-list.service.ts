import type { Db } from '../client';
import { newId, nowIso } from '../ids';
import { createCatalogRepository } from '../repositories/catalog.repository';
import {
  createShoppingListRepository,
  type ListFilters,
  type ListProgress,
} from '../repositories/shopping-list.repository';
import type {
  NewShoppingListItem,
  ShoppingList,
  ShoppingListItem,
} from '../schema';
import { compact } from '../utils';

export interface CreateListInput {
  name: string;
  estimatedBudget?: number | null;
  assignedToUserId?: string | null;
  createdByUserId?: string | null;
}

/** Add an item straight from the master catalog (product_id set). */
export interface AddCatalogItemInput {
  productId: string;
  quantity?: number;
  unit?: string;
  /** Overrides `products.reference_price` when the shopper knows better. */
  estimatedPrice?: number;
  notes?: string | null;
}

/** Add an ad-hoc item that is not in the catalog (product_id NULL). */
export interface AddCustomItemInput {
  productId?: null;
  customName: string;
  categoryId?: string | null;
  quantity?: number;
  unit?: string;
  estimatedPrice?: number;
  notes?: string | null;
}

export type AddListItemInput = AddCatalogItemInput | AddCustomItemInput;

export type UpdateListItemInput = {
  quantity?: number;
  unit?: string | null;
  estimatedPrice?: number | null;
  customName?: string;
  categoryId?: string | null;
  notes?: string | null;
};

export interface ListProgressView extends ListProgress {
  /** `purchased_count / total_active_count`; 0 when the list is empty. */
  progressRatio: number;
}

export type ShoppingListWithProgress = ShoppingList & {
  progress: ListProgressView;
};

export interface ListQuery {
  assignedToUserId?: string;
}

function toProgressView(progress: ListProgress): ListProgressView {
  return {
    ...progress,
    progressRatio:
      progress.totalActiveCount > 0
        ? progress.purchasedCount / progress.totalActiveCount
        : 0,
  };
}

/**
 * Shopping list lifecycle: creation, item management, progress math, and
 * completion. All mutations run in atomic transactions with
 * `sync_status = 'pending'` transitions.
 */
export function createShoppingListService(db: Db) {
  const lists = createShoppingListRepository(db);
  const catalog = createCatalogRepository(db);

  function requireList(id: string): ShoppingList {
    const list = lists.getListById(id);
    if (!list || list.deletedAt) {
      throw new Error(`Shopping list not found: ${id}`);
    }
    return list;
  }

  function requireItem(id: string): ShoppingListItem {
    const item = lists.getItemById(id);
    if (!item || item.deletedAt) {
      throw new Error(`Shopping list item not found: ${id}`);
    }
    return item;
  }

  function queryWithProgress(filters: ListFilters): ShoppingListWithProgress[] {
    return lists.listLists(filters).map((list) => ({
      ...list,
      progress: toProgressView(lists.getProgress(list.id)),
    }));
  }

  return {
    createList(input: CreateListInput): ShoppingList {
      const name = input.name.trim();
      if (!name) {
        throw new Error('Shopping list name is required');
      }

      return db.transaction(() =>
        lists.insertList({
          id: newId(),
          name,
          status: 'active',
          estimatedBudget: input.estimatedBudget ?? null,
          assignedToUserId: input.assignedToUserId ?? null,
          createdByUserId: input.createdByUserId ?? null,
          syncStatus: 'pending',
        }),
      );
    },

    /** Every non-deleted list (optionally filtered) with live progress. */
    getLists(filters: ListFilters = {}): ShoppingListWithProgress[] {
      return queryWithProgress(filters);
    },

    /** Concurrent active lists, optionally only those assigned to a user. */
    getActiveLists(filter: ListQuery = {}): ShoppingListWithProgress[] {
      return queryWithProgress({
        status: 'active',
        assignedToUserId: filter.assignedToUserId,
      });
    },

    getList(id: string): ShoppingList {
      return requireList(id);
    },

    getListProgress(id: string): ListProgressView {
      return db.transaction(() =>
        toProgressView(lists.getProgress(requireList(id).id)),
      );
    },

    /**
     * Adds a catalog product (estimated price defaults to
     * `products.reference_price`) or an ad-hoc custom item. `productId`
     * takes precedence when both are provided.
     */
    addListItem(listId: string, input: AddListItemInput): ShoppingListItem {
      return db.transaction(() => {
        requireList(listId);

        if (input.productId) {
          const product = catalog.getProductById(input.productId);
          if (!product || product.deletedAt) {
            throw new Error(`Product not found: ${input.productId}`);
          }
          return lists.insertItem({
            id: newId(),
            shoppingListId: listId,
            productId: product.id,
            customName: null,
            categoryId: product.categoryId,
            quantity: input.quantity ?? 1,
            unit: input.unit ?? product.defaultUnit,
            estimatedPrice: input.estimatedPrice ?? product.referencePrice,
            status: 'pending',
            syncStatus: 'pending',
            notes: input.notes ?? null,
          });
        }

        if ('customName' in input) {
          const customName = input.customName.trim();
          if (!customName) {
            throw new Error('Custom item name is required');
          }
          return lists.insertItem({
            id: newId(),
            shoppingListId: listId,
            productId: null,
            customName,
            categoryId: input.categoryId ?? null,
            quantity: input.quantity ?? 1,
            unit: input.unit ?? null,
            estimatedPrice: input.estimatedPrice ?? null,
            status: 'pending',
            syncStatus: 'pending',
            notes: input.notes ?? null,
          });
        }

        throw new Error('Either productId or customName is required');
      });
    },

    updateListItem(id: string, patch: UpdateListItemInput): ShoppingListItem {
      return db.transaction(() => {
        requireItem(id);

        const updates = compact({
          ...patch,
          customName:
            patch.customName !== undefined
              ? patch.customName.trim()
              : undefined,
        }) as Partial<NewShoppingListItem>;
        if (updates.customName !== undefined && !updates.customName) {
          throw new Error('Custom item name is required');
        }

        const updated = lists.updateItem(id, updates);
        if (!updated) {
          throw new Error(`Shopping list item not found: ${id}`);
        }
        return updated;
      });
    },

    /** Soft-deletes the item; aggregates exclude it immediately. */
    removeListItem(id: string): ShoppingListItem {
      return db.transaction(() => {
        requireItem(id);
        const removed = lists.updateItem(id, { deletedAt: nowIso() });
        if (!removed) {
          throw new Error(`Shopping list item not found: ${id}`);
        }
        return removed;
      });
    },

    completeList(id: string): ShoppingList {
      return db.transaction(() => {
        requireList(id);
        const completed = lists.updateList(id, {
          status: 'completed',
          completedAt: nowIso(),
        });
        if (!completed) {
          throw new Error(`Shopping list not found: ${id}`);
        }
        return completed;
      });
    },

    getListItems(listId: string): ShoppingListItem[] {
      return db.transaction(() => {
        requireList(listId);
        return lists.listItems(listId);
      });
    },

    getListItem(id: string): ShoppingListItem {
      return requireItem(id);
    },
  };
}

export type ShoppingListService = ReturnType<typeof createShoppingListService>;
