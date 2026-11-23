-- Initial no-op migration: the schema gets its tables with the first feature.
-- Every migration must contain at least one executable statement: a
-- comment-only file makes expo-sqlite's prepareSync return a null statement,
-- which throws SQLITE_MISUSE when the migrator runs it.
SELECT 1;
