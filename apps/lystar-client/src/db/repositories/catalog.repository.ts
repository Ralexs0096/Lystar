import { and, eq, isNull, like } from 'drizzle-orm';

import type { Db } from '../client';
import { nowIso } from '../ids';
import {
  categories,
  products,
  type Category,
  type NewProduct,
  type Product,
} from '../schema';

export interface ProductFilters {
  /** Case-insensitive substring match against `products.name`. */
  query?: string;
  categoryId?: string;
  /** Include soft-deleted (archived) products. Defaults to `false`. */
  includeArchived?: boolean;
}

/** Row-level data access for the master catalog. No transactions here — */
/** services own transaction boundaries and compose repositories freely. */
export function createCatalogRepository(db: Db) {
  return {
    getProductById(id: string): Product | undefined {
      return db
        .select()
        .from(products)
        .where(eq(products.id, id))
        .get();
    },

    insertProduct(values: NewProduct): Product {
      const row = db.insert(products).values(values).returning().get();
      if (!row) {
        throw new Error('Failed to insert product');
      }
      return row;
    },

    /** Patches the product and always flags it for backend sync. */
    updateProduct(
      id: string,
      patch: Partial<NewProduct>,
    ): Product | undefined {
      return db
        .update(products)
        .set({ ...patch, syncStatus: 'pending' })
        .where(eq(products.id, id))
        .returning()
        .get();
    },

    softDeleteProduct(id: string): Product | undefined {
      return db
        .update(products)
        .set({ deletedAt: nowIso(), syncStatus: 'pending' })
        .where(eq(products.id, id))
        .returning()
        .get();
    },

    searchProducts(filters: ProductFilters = {}): Product[] {
      const conditions = [];
      if (!filters.includeArchived) {
        conditions.push(isNull(products.deletedAt));
      }
      if (filters.categoryId) {
        conditions.push(eq(products.categoryId, filters.categoryId));
      }
      if (filters.query) {
        // Local search: a leading wildcard disables index use, which is fine
        // for the catalog sizes this app targets.
        conditions.push(like(products.name, `%${filters.query}%`));
      }

      return db
        .select()
        .from(products)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(products.name)
        .all();
    },

    listCategories(): Category[] {
      return db
        .select()
        .from(categories)
        .where(isNull(categories.deletedAt))
        .orderBy(categories.sortOrder, categories.name)
        .all();
    },

    getCategoryById(id: string): Category | undefined {
      return db
        .select()
        .from(categories)
        .where(eq(categories.id, id))
        .get();
    },
  };
}

export type CatalogRepository = ReturnType<typeof createCatalogRepository>;
