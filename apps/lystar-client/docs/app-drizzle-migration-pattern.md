# App Migration Pattern: Drizzle ORM + Hand-Rolled Versioned Migrations

> This doc describes **the pattern used by this project's mobile app** for
> managing SQLite schema with Drizzle ORM, and how to replicate it in a new
> project.

---

## The pattern in one paragraph

Use **Drizzle ORM as the query layer and type source** (`drizzle-orm/expo-sqlite`
over `expo-sqlite`), define your schema in one TypeScript file, but do **not**
use drizzle-kit's generated migrations at runtime. Instead, keep a **plain
append-only array of versioned, raw-SQL migrations** in code, track the applied
version in a small key/value table, and run pending migrations synchronously
at app startup. drizzle-kit is still configured, but only as a dev convenience
(studio / `db:push` against a local scratch DB) — never as the runtime
migration mechanism.

### Why this style instead of `drizzle-kit migrate`

- expo-sqlite apps need migrations to run **synchronously at first launch**,
  on-device, with no CLI and no CI step — a code-defined runner is the
  simplest thing that does that.
- **Append-only, no `down`**: mobile installs can't roll back a schema anyway;
  forward-only matches reality.
- **Zero build tooling on the critical path**: adding a schema change is a
  TypeScript diff, reviewable in one place next to the Drizzle schema.
- **Idempotency-friendly**: since the pattern pre-dates the migration system
  in some installs (drifted schemas), migrations use `IF NOT EXISTS` /
  safe `ADD COLUMN` and the runner tolerates "already exists" errors.

---

## Architecture

```
src/database/
├── index.ts       ← composition root: open DB → bootstrap → migrate → export Drizzle
├── schema.ts      ← single source of truth for Drizzle (types + queries)
├── migrations.ts  ← append-only list of versioned SQL migrations
└── migrate.ts     ← runner: read version → filter → sort → exec → bump version
```

Dependency flow (one direction only):

```
index.ts ──▶ migrate.ts ──▶ migrations.ts
    │
    └────▶ schema.ts ──▶ drizzle(expoDb, { schema })
```

### 1. `schema.ts` — Drizzle schema (the "what")

```ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  code: text('code').primaryKey(),
  price: real('price').notNull(),
  // timestamps: INTEGER columns with { mode: 'timestamp' }
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

// Types come free with the schema:
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
```

Conventions used in this project:

- `TEXT` primary keys (UUIDs generated app-side), not autoincrement.
- Timestamps as `integer(..., { mode: 'timestamp' })` with
  `$defaultFn`/`$onUpdateFn`.
- Export `$inferSelect` / `$inferInsert` types for every table.
- Include a `sync_info` key/value table — it doubles as the migration
  version store.

### 2. `migrations.ts` — migration definitions (the "how")

```ts
export interface Migration {
  version: number; // sequential, 1-based, never reused
  description: string; // one-line summary, appears in logs
  up: string; // raw SQL. There is no down.
}

export const migrations: Migration[] = [
  {
    version: 1,
    description: 'Initial schema: products, product_lists, ...',
    up: `
      CREATE TABLE IF NOT EXISTS products (...);
      CREATE TABLE IF NOT EXISTS sync_info (...);
    `,
  },
  {
    version: 2,
    description: 'Add discount columns to products',
    up: `
      ALTER TABLE products ADD COLUMN discount_percentage REAL DEFAULT 0;
      ALTER TABLE products ADD COLUMN discount_valid_until INTEGER;
    `,
  },
  // Future migrations appended here — never edit above this line
];
```

Style rules:

- **Append-only.** Shipped migrations are frozen. Adding a column? New entry.
- Write **idempotent SQL**: `CREATE TABLE IF NOT EXISTS`,
  `CREATE INDEX IF NOT EXISTS`. `ALTER TABLE ADD COLUMN` is inherently
  non-idempotent, which is fine — the runner handles it (below).
- Keep each migration **small and single-purpose**; the description is your
  changelog.
- Versions are integers, gaps allowed, ordering enforced by the runner.

### 3. `migrate.ts` — the runner (the "when")

```ts
import type { SQLiteDatabase } from 'expo-sqlite';
import { migrations } from './migrations';

const VERSION_KEY = 'db_version';

export function getCurrentVersion(db: SQLiteDatabase): number {
  const result = db.getFirstSync('SELECT value FROM sync_info WHERE key = ?', [VERSION_KEY]);
  return result ? parseInt((result as any).value, 10) || 0 : 0;
}

export function setVersion(db: SQLiteDatabase, version: number): void {
  db.runSync('INSERT OR REPLACE INTO sync_info (key, value) VALUES (?, ?)', [VERSION_KEY, String(version)]);
}

export function runMigrations(db: SQLiteDatabase): void {
  const currentVersion = getCurrentVersion(db);
  const pending = migrations.filter((m) => m.version > currentVersion).sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    console.log(`Running migration v${migration.version}: ${migration.description}`);
    try {
      db.execSync(migration.up);
    } catch (error: any) {
      const msg = error?.message ?? '';
      // Tolerate partially-applied/drifted schemas
      if (msg.includes('duplicate column name') || msg.includes('already exists')) {
        console.log(`Migration v${migration.version}: some objects already exist, continuing`);
      } else {
        throw error;
      }
    }
    setVersion(db, migration.version);
  }
}
```

Semantics to preserve when copying:

- Version is read **before** anything runs; each migration bumps the version
  **individually** after it succeeds (a crash mid-sequence resumes where it
  left off).
- "Already exists" errors are swallowed (version still bumps); everything
  else rethrows and aborts startup.
- Everything is synchronous — required because it runs at module import.

### 4. `index.ts` — composition root

```ts
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import * as schema from './schema';
import { runMigrations } from './migrate';

export const expoDb = openDatabaseSync('products.db');

// Bootstrap: the version store must exist before the runner reads it.
expoDb.execSync(`
  CREATE TABLE IF NOT EXISTS sync_info (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`);

runMigrations(expoDb); // ← runs on import, before any query

export const db = drizzle(expoDb, { schema });
export { schema };
```

The whole app imports `db` from this one file — nobody else touches
`openDatabaseSync` or raw SQL directly.

---

## How to use the pattern day-to-day

**Adding a table:** append `CREATE TABLE IF NOT EXISTS ...` as migration
`n + 1`, add the `sqliteTable` to `schema.ts` (with `$inferSelect` /
`$inferInsert` exports), commit both together.

**Adding a column:** `ALTER TABLE x ADD COLUMN ...` as a new migration, mirror
it in `schema.ts`. Remember SQLite can't add `NOT NULL` without a `DEFAULT`.

**Adding an index:** `CREATE INDEX IF NOT EXISTS` in a new migration; note it
in the schema file as a comment if it's not auto-derived by Drizzle.

**Testing a schema change:**

1. **Fresh path** — wipe app data / uninstall+reinstall: migrations 1→N run
   from zero.
2. **Upgrade path** — launch a build from before your change: only your new
   migration runs against the old schema.
   Both paths must work before shipping.

---

## Implementing it in a new project (copy-paste guide)

1. **Install:**
   ```bash
   bun add expo-sqlite drizzle-orm
   bun add -d drizzle-kit
   ```
2. **Create `src/database/schema.ts`** — define your tables following the
   conventions above. Include `syncInfo` (key/value) from day one.
3. **Create `src/database/migrations.ts`** — paste the `Migration` interface
   and start with `version: 1` containing your full initial schema (same SQL
   as what your schema.ts implies). Leave the array ready to be appended to.
4. **Create `src/database/migrate.ts`** — paste the runner verbatim. It has
   no project-specific logic except `VERSION_KEY`.
5. **Create `src/database/index.ts`** — open DB → `execSync` the `sync_info`
   bootstrap → `runMigrations(db)` → `drizzle(db, { schema })`. Export only
   `db`, `schema`, and table refs.
6. **Configure drizzle-kit (optional, dev-only):**
   ```ts
   // drizzle.config.ts
   import { defineConfig } from 'drizzle-kit';
   export default defineConfig({
     schema: './src/database/schema.ts',
     out: './drizzle',
     dialect: 'sqlite',
     dbCredentials: { url: 'products.db' },
   });
   ```
   Use it only for `db:studio` / exploring with `db:push` in dev. Runtime
   migrations are the runner above.
7. **Import `src/database` exactly once** (from your app entry) so migrations
   run before anything queries.
8. **Discipline from day one:** append-only, versions never reused, schema.ts
   and migrations.ts always updated in the same commit.

### New-project rules recap

1. One DB file, one `src/database` module, one import point.
2. `sync_info` bootstrap happens _outside_ migration 1 (before the runner),
   so the version check always works.
3. Migrations are code, run synchronously, no CLI, no `down`.
4. Drizzle is for **types and queries**, not for runtime migrations.
5. When in doubt, a new migration beats editing an old one — every time.

---

## Relevant files (reference implementation)

| Path                                             | Role                            |
| ------------------------------------------------ | ------------------------------- |
| `products-prices-app/src/database/index.ts`      | Composition root                |
| `products-prices-app/src/database/schema.ts`     | Drizzle schema + inferred types |
| `products-prices-app/src/database/migrations.ts` | Migration definitions (v1–6)    |
| `products-prices-app/src/database/migrate.ts`    | Version-aware runner            |
| `products-prices-app/drizzle.config.ts`          | dev-only drizzle-kit config     |
