import { and, eq, gte, isNull, lte, sql } from 'drizzle-orm';

import type { Db } from '../client';
import { categories, priceHistory } from '../schema';

export interface SpendingFilter {
  /** Inclusive ISO-8601 lower bound on `price_history.recorded_at`. */
  from?: string;
  /** Inclusive ISO-8601 upper bound on `price_history.recorded_at`. */
  to?: string;
}

export interface CategorySpending {
  categoryId: string | null;
  categoryName: string;
  total: number;
  /** Share of the grand total, 0–100 with one decimal. */
  percentage: number;
}

export interface SpendingReport {
  from: string | null;
  to: string | null;
  /** Grand total across every category in range. */
  total: number;
  /** Categories ordered by spend, highest first. */
  categories: CategorySpending[];
}

/**
 * Expense reporting over the append-only `price_history` ledger, grouped by
 * category for a (optional) date range. ISO-8601 UTC strings compare
 * lexicographically, so plain `>=` / `<=` bounds are chronological.
 */
export function createReportingService(db: Db) {
  return {
    getCategorySpending(filter: SpendingFilter = {}): SpendingReport {
      const conditions = [];
      if (filter.from) {
        conditions.push(gte(priceHistory.recordedAt, filter.from));
      }
      if (filter.to) {
        conditions.push(lte(priceHistory.recordedAt, filter.to));
      }

      const categoryName = sql<string>`coalesce(${categories.name}, 'Sin categoría')`;

      const rows = db
        .select({
          categoryId: priceHistory.categoryId,
          categoryName,
          total: sql<number>`coalesce(sum(${priceHistory.price}), 0)`,
        })
        .from(priceHistory)
        .leftJoin(
          categories,
          and(
            eq(categories.id, priceHistory.categoryId),
            isNull(categories.deletedAt),
          ),
        )
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .groupBy(priceHistory.categoryId, categoryName)
        .orderBy(sql`sum(${priceHistory.price}) desc`)
        .all();

      const total = rows.reduce((sum, row) => sum + Number(row.total), 0);

      return {
        from: filter.from ?? null,
        to: filter.to ?? null,
        total,
        categories: rows.map((row) => {
          const rowTotal = Number(row.total);
          return {
            categoryId: row.categoryId,
            categoryName: row.categoryName,
            total: rowTotal,
            percentage:
              total > 0 ? Number(((rowTotal / total) * 100).toFixed(1)) : 0,
          };
        }),
      };
    },
  };
}

export type ReportingService = ReturnType<typeof createReportingService>;
