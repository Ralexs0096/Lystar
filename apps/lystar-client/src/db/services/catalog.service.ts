import type { Db } from '../client';
import { newId } from '../ids';
import {
  createCatalogRepository,
  type ProductFilters,
} from '../repositories/catalog.repository';
import type { Category, NewProduct, Product } from '../schema';
import { compact } from '../utils';

export interface CreateProductInput {
  name: string;
  categoryId?: string | null;
  defaultUnit?: string | null;
  referencePrice?: number | null;
  isVariablePrice?: boolean;
  notes?: string | null;
  createdByUserId?: string | null;
}

export type UpdateProductInput = Partial<
  Omit<CreateProductInput, 'createdByUserId'>
>;

/**
 * Master catalog workflows. Every mutation runs in an atomic transaction and
 * leaves `sync_status = 'pending'` for the future backend sync.
 */
export function createCatalogService(db: Db) {
  const repo = createCatalogRepository(db);

  function requireExisting(id: string): Product {
    const product = repo.getProductById(id);
    if (!product) {
      throw new Error(`Product not found: ${id}`);
    }
    return product;
  }

  return {
    createProduct(input: CreateProductInput): Product {
      const name = input.name.trim();
      if (!name) {
        throw new Error('Product name is required');
      }

      return db.transaction(() =>
        repo.insertProduct({
          id: newId(),
          name,
          categoryId: input.categoryId ?? null,
          defaultUnit: input.defaultUnit ?? null,
          referencePrice: input.referencePrice ?? null,
          isVariablePrice: input.isVariablePrice ?? false,
          notes: input.notes ?? null,
          createdByUserId: input.createdByUserId ?? null,
          syncStatus: 'pending',
        }),
      );
    },

    updateProduct(id: string, patch: UpdateProductInput): Product {
      return db.transaction(() => {
        requireExisting(id);

        const updates = compact({
          ...patch,
          name: patch.name !== undefined ? patch.name.trim() : undefined,
        }) as Partial<NewProduct>;
        if (updates.name !== undefined && !updates.name) {
          throw new Error('Product name is required');
        }

        const updated = repo.updateProduct(id, updates);
        if (!updated) {
          throw new Error(`Product not found: ${id}`);
        }
        return updated;
      });
    },

    /** Soft-deletes the product; rows stay for history and future sync. */
    archiveProduct(id: string): Product {
      return db.transaction(() => {
        requireExisting(id);
        const archived = repo.softDeleteProduct(id);
        if (!archived) {
          throw new Error(`Product not found: ${id}`);
        }
        return archived;
      });
    },

    searchProducts(filters: ProductFilters = {}): Product[] {
      return repo.searchProducts(filters);
    },

    getProduct(id: string): Product | undefined {
      return repo.getProductById(id);
    },

    listCategories(): Category[] {
      return repo.listCategories();
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;
