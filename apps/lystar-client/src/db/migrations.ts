/**
 * Append-only, hand-rolled SQL migrations (see
 * docs/app-drizzle-migration-pattern.md).
 *
 * Rules:
 * - Shipped migrations are frozen: never edit an entry above the last one,
 *   only append `version: n + 1`.
 * - SQL must be idempotent (`IF NOT EXISTS`) — the runner tolerates objects
 *   that already exist on drifted installs.
 * - There is no `down`: mobile installs cannot roll back a schema.
 * - Mirror every table/index change in `schema.ts` in the same commit.
 *
 * `sync_info` (the migration version store) is bootstrapped by `client.ts`
 * *before* the runner starts, so it is intentionally not created here.
 */

export interface Migration {
  /** Sequential, 1-based, never reused. Gaps are allowed. */
  version: number;
  /** One-line summary; appears in the startup log. */
  description: string;
  /** Raw SQL. There is no down migration. */
  up: string;
}

export const migrations: Migration[] = [
  {
    version: 1,
    description: 'Core catalog: users, categories, products',
    up: `
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        email TEXT,
        avatar_url TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        icon TEXT,
        color TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY NOT NULL,
        category_id TEXT REFERENCES categories(id),
        name TEXT NOT NULL,
        default_unit TEXT,
        reference_price REAL,
        is_variable_price INTEGER NOT NULL DEFAULT 0
          CHECK (is_variable_price IN (0, 1)),
        notes TEXT,
        created_by_user_id TEXT REFERENCES users(id),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE INDEX IF NOT EXISTS idx_products_category_id
        ON products (category_id);
      CREATE INDEX IF NOT EXISTS idx_products_created_by_user_id
        ON products (created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_products_sync_status
        ON products (sync_status);
      CREATE INDEX IF NOT EXISTS idx_categories_sync_status
        ON categories (sync_status);
    `,
  },
  {
    version: 2,
    description: 'Shopping lists and in-market list items',
    up: `
      CREATE TABLE IF NOT EXISTS shopping_lists (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active'
          CHECK (status IN ('active', 'completed')),
        estimated_budget REAL,
        assigned_to_user_id TEXT REFERENCES users(id),
        created_by_user_id TEXT REFERENCES users(id),
        completed_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE TABLE IF NOT EXISTS shopping_list_items (
        id TEXT PRIMARY KEY NOT NULL,
        shopping_list_id TEXT NOT NULL REFERENCES shopping_lists(id),
        product_id TEXT REFERENCES products(id),
        custom_name TEXT,
        category_id TEXT REFERENCES categories(id),
        quantity REAL NOT NULL DEFAULT 1,
        unit TEXT,
        estimated_price REAL,
        actual_price REAL,
        is_price_modified INTEGER NOT NULL DEFAULT 0
          CHECK (is_price_modified IN (0, 1)),
        status TEXT NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending', 'purchased', 'out_of_stock', 'substituted')),
        substitute_product_id TEXT REFERENCES products(id),
        substitute_name TEXT,
        substitute_price REAL,
        notes TEXT,
        purchased_by_user_id TEXT REFERENCES users(id),
        purchased_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE INDEX IF NOT EXISTS idx_shopping_lists_status
        ON shopping_lists (status);
      CREATE INDEX IF NOT EXISTS idx_shopping_lists_assigned_to_user_id
        ON shopping_lists (assigned_to_user_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_lists_created_by_user_id
        ON shopping_lists (created_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_lists_sync_status
        ON shopping_lists (sync_status);

      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_shopping_list_id
        ON shopping_list_items (shopping_list_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_product_id
        ON shopping_list_items (product_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_category_id
        ON shopping_list_items (category_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_substitute_product_id
        ON shopping_list_items (substitute_product_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_purchased_by_user_id
        ON shopping_list_items (purchased_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_status
        ON shopping_list_items (status);
      CREATE INDEX IF NOT EXISTS idx_shopping_list_items_sync_status
        ON shopping_list_items (sync_status);
    `,
  },
  {
    version: 3,
    description: 'Price reconciliation queue and price history ledger',
    up: `
      CREATE TABLE IF NOT EXISTS price_reconciliations (
        id TEXT PRIMARY KEY NOT NULL,
        shopping_list_item_id TEXT NOT NULL REFERENCES shopping_list_items(id),
        product_id TEXT REFERENCES products(id),
        change_type TEXT NOT NULL
          CHECK (change_type IN ('price_change', 'substitute_new', 'substitute_existing')),
        old_price REAL,
        new_price REAL,
        suggested_name TEXT,
        suggested_category_id TEXT REFERENCES categories(id),
        suggested_unit TEXT,
        status TEXT NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending', 'approved', 'dismissed')),
        resolved_by_user_id TEXT REFERENCES users(id),
        resolved_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE TABLE IF NOT EXISTS price_history (
        id TEXT PRIMARY KEY NOT NULL,
        product_id TEXT REFERENCES products(id),
        category_id TEXT REFERENCES categories(id),
        shopping_list_id TEXT REFERENCES shopping_lists(id),
        price REAL NOT NULL,
        quantity REAL NOT NULL DEFAULT 1,
        unit TEXT,
        recorded_at TEXT NOT NULL,
        recorded_by_user_id TEXT REFERENCES users(id),
        created_at TEXT NOT NULL,
        sync_status TEXT NOT NULL DEFAULT 'pending'
          CHECK (sync_status IN ('pending', 'synced', 'conflict'))
      );

      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_shopping_list_item_id
        ON price_reconciliations (shopping_list_item_id);
      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_product_id
        ON price_reconciliations (product_id);
      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_suggested_category_id
        ON price_reconciliations (suggested_category_id);
      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_resolved_by_user_id
        ON price_reconciliations (resolved_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_status
        ON price_reconciliations (status);
      CREATE INDEX IF NOT EXISTS idx_price_reconciliations_sync_status
        ON price_reconciliations (sync_status);

      CREATE INDEX IF NOT EXISTS idx_price_history_product_id_recorded_at
        ON price_history (product_id, recorded_at);
      CREATE INDEX IF NOT EXISTS idx_price_history_category_id
        ON price_history (category_id);
      CREATE INDEX IF NOT EXISTS idx_price_history_shopping_list_id
        ON price_history (shopping_list_id);
      CREATE INDEX IF NOT EXISTS idx_price_history_recorded_by_user_id
        ON price_history (recorded_by_user_id);
      CREATE INDEX IF NOT EXISTS idx_price_history_sync_status
        ON price_history (sync_status);
    `,
  },
  {
    version: 4,
    description: 'Onboarding: users.favorite_color and app_settings store',
    up: `
      -- The idempotent CREATE comes first: execSync aborts on the first
      -- throwing statement, and the runner swallows "duplicate column"
      -- errors from the ALTER. With the ALTER first, an install that
      -- crashed between the ALTER and the version bump would re-run this
      -- migration, tolerate the duplicate, bump the version — and never
      -- create app_settings. This order makes every partial apply converge.
      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      ALTER TABLE users ADD COLUMN favorite_color TEXT;
    `,
  },
];
