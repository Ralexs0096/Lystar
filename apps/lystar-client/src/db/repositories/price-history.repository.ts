import type { Db } from '../client';
import {
  priceHistory,
  type NewPriceHistoryEntry,
  type PriceHistoryEntry,
} from '../schema';

/**
 * Append-only ledger of what was actually paid. Rows are written by
 * `ItemExecutionService` when an item is purchased or substituted — never
 * for out-of-stock items.
 */
export function createPriceHistoryRepository(db: Db) {
  return {
    insertEntry(values: NewPriceHistoryEntry): PriceHistoryEntry {
      const row = db.insert(priceHistory).values(values).returning().get();
      if (!row) {
        throw new Error('Failed to insert price history entry');
      }
      return row;
    },
  };
}

export type PriceHistoryRepository = ReturnType<
  typeof createPriceHistoryRepository
>;
