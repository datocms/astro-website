const cache = new Map<string, string>();

/*
 * A short hash of a query, for the analytics. Equal queries give the same
 * hash, thus the events of one query group together, and the text of the
 * query does not leave the browser. When the browser has no SubtleCrypto,
 * the hash is an empty string.
 */
export async function hashQuery(query: string): Promise<string> {
  const key = query.trim().toLowerCase();
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  try {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
    const hash = Array.from(new Uint8Array(digest).slice(0, 8), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
    cache.set(key, hash);
    return hash;
  } catch {
    return '';
  }
}
