/**
 * Client-generated identifiers and timestamps for offline-first writes.
 *
 * Every mutation must be fully describeable without a server round-trip, so
 * primary keys are UUIDv4 minted app-side and timestamps are ISO-8601 UTC
 * strings (`2026-01-31T12:00:00.000Z`) stored in TEXT columns — lexicographic
 * ordering of these strings matches chronological ordering.
 */

const UUID_V4_TEMPLATE = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';

/** Returns a fresh RFC 4122 v4 UUID. */
export function newId(): string {
  const cryptoRef = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;
  if (typeof cryptoRef?.randomUUID === 'function') {
    return cryptoRef.randomUUID();
  }

  // Hermes does not expose `crypto.randomUUID`. Fall back to a Math.random
  // shaped v4 id — these ids are local record keys, never security tokens.
  return UUID_V4_TEMPLATE.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

/** Returns the current instant as an ISO-8601 UTC string. */
export function nowIso(): string {
  return new Date().toISOString();
}
