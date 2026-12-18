import type { Db } from '../client';

import { createCatalogService } from './catalog.service';
import { createItemExecutionService } from './item-execution.service';
import { createOnboardingService } from './onboarding.service';
import { createReconciliationService } from './reconciliation.service';
import { createReportingService } from './reporting.service';
import { createShoppingListService } from './shopping-list.service';

/**
 * Composition helper: builds every domain service over one database handle.
 * Services never call each other (each public method opens its own
 * transaction, and SQLite transactions do not nest on one connection) —
 * cross-aggregate workflows are composed by the caller or live in the
 * service that owns the transaction.
 */
export function createServices(db: Db) {
  return {
    catalog: createCatalogService(db),
    shoppingLists: createShoppingListService(db),
    itemExecution: createItemExecutionService(db),
    reconciliations: createReconciliationService(db),
    reporting: createReportingService(db),
    onboarding: createOnboardingService(db),
  };
}

/**
 * The composed service container — the type consumers (UI hooks, zustand
 * stores, tests) annotate their services object with instead of repeating
 * `ReturnType<typeof createServices>` by hand:
 *
 * ```ts
 * const services: Services = createServices(getDb());
 * ```
 */
export type Services = ReturnType<typeof createServices>;

export * from './catalog.service';
export * from './shopping-list.service';
export * from './item-execution.service';
export * from './reconciliation.service';
export * from './reporting.service';
export * from './onboarding.service';
