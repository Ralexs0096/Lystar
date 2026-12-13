import { randomUUID } from 'expo-crypto';

/**
 * Client-generated identifiers and timestamps for offline-first writes.
 *
 * Every mutation must be fully describeable without a server round-trip, so
 * primary keys are UUIDv4 minted app-side via expo-crypto's native-backed
 * `randomUUID()` (RFC 4122). React Native/Hermes exposes no Web Crypto
 * global, which is why a library-backed generator is used instead of a
 * hand-rolled fallback. Timestamps are ISO-8601 UTC strings
 * (`2026-01-31T12:00:00.000Z`) stored in TEXT columns — lexicographic
 * ordering of these strings matches chronological ordering.
 */
export function newId(): string {
  return randomUUID();
}

/** Returns the current instant as an ISO-8601 UTC string. */
export function nowIso(): string {
  return new Date().toISOString();
}
