import { AsyncLocalStorage } from 'node:async_hooks';
import { LRUCache } from 'lru-cache';

/*
 * A cache in KV for the highlighted code of a page.
 *
 * The first code of a language in an isolate of the Worker is slow: Shiki
 * compiles the regular expressions of the grammar (more than 100 ms of CPU
 * for TypeScript). Thus KV keeps the highlighted code of each page, and a new
 * isolate reads it from there.
 *
 * All the code of a page is in one entry of KV, thus a page needs one read
 * only. The middleware `codeCache` gives each request its state, and writes
 * the entry after the render when the page made new code.
 *
 * When an isolate has compiled a language, it highlights the next code of
 * that language itself: this is then faster than a read from KV. Thus only a
 * new isolate reads and writes KV.
 *
 * KV is a cache only: with no binding (local dev without it), with no state
 * of the request or with an error, the isolate highlights the code itself.
 */

// Change this number to drop all the entries of KV.
const CACHE_VERSION = 1;

// An entry that no request reads leaves KV after this time, in seconds.
const CACHE_TTL = 60 * 60 * 24 * 30;

// With more items than this, an entry keeps only the items of the last render.
const MAX_ITEMS = 400;

type Entry = Record<string, unknown>;

type State = {
  // The key of the entry of the page in KV.
  entryKey: string;
  // The entry in KV. The first item that needs it starts the read.
  stored?: Promise<Entry>;
  // The items that the render of the page used.
  used: Entry;
  // The render made an item that the entry does not have.
  dirty: boolean;
};

const storage = new AsyncLocalStorage<State>();

// The items that this isolate read or made.
const memo = new LRUCache<string, object | string>({ max: 1500 });

async function kv() {
  try {
    const { env } = await import('cloudflare:workers');
    return env.DATA_SOURCES;
  } catch {
    // No Workers runtime: there is no KV.
    return undefined;
  }
}

async function readEntry(key: string): Promise<Entry> {
  try {
    return (await (await kv())?.get<Entry>(key, 'json')) ?? {};
  } catch {
    return {};
  }
}

/** Read a text from KV, for a value that is not part of a page. */
export async function readCachedText(key: string): Promise<string | null> {
  try {
    return (await (await kv())?.get<string>(`code:${CACHE_VERSION}:${key}`, 'json')) ?? null;
  } catch {
    return null;
  }
}

/** Write a text to KV. The response does not wait for the write. */
export async function writeCachedText(key: string, text: string) {
  await put(`code:${CACHE_VERSION}:${key}`, text);
}

async function put(key: string, value: unknown) {
  try {
    const { waitUntil } = await import('cloudflare:workers');
    const write = (await kv())?.put(key, JSON.stringify(value), { expirationTtl: CACHE_TTL });
    if (write) waitUntil(write.catch(() => undefined));
  } catch {
    // No Workers runtime: there is no KV.
  }
}

/** The SHA-256 of a text, in hexadecimal. */
export async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Run the render of a page with the state of its cache. Call the function
 * that `fn` gets when the render is complete: it writes the entry of the page
 * if the render made new items.
 */
export function withPageCache<T>(pathname: string, fn: (flush: () => Promise<void>) => Promise<T>) {
  const state: State = {
    entryKey: `code:${CACHE_VERSION}:page:${pathname}`,
    used: {},
    dirty: false,
  };

  const flush = async () => {
    if (!state.dirty) return;
    state.dirty = false;
    const stored = (await state.stored) ?? {};
    const merged = { ...stored, ...state.used };
    await put(state.entryKey, Object.keys(merged).length > MAX_ITEMS ? state.used : merged);
  };

  return storage.run(state, () => fn(flush));
}

/**
 * Find an item of the page. `warm` says that the isolate can make the item
 * fast: the function then does not start a read from KV. No result: make the
 * item, and give it to `storeForPage`.
 */
export async function findForPage<T extends object | string>(
  key: string,
  warm: boolean,
): Promise<T | undefined> {
  const state = storage.getStore();

  const known = memo.get(key);
  if (known !== undefined) {
    if (state) state.used[key] = known;
    return known as T;
  }

  if (!state) return undefined;
  // A read that a different item of the page started costs nothing more.
  if (warm && !state.stored) return undefined;

  state.stored ??= readEntry(state.entryKey);
  const item = (await state.stored)[key];
  if (item === undefined || item === null) return undefined;

  memo.set(key, item);
  state.used[key] = item;
  return item as T;
}

/**
 * Keep an item that the isolate made. If the page read its entry from KV,
 * the entry did not have the item: the entry then gets it after the render.
 */
export function storeForPage(key: string, item: object | string) {
  memo.set(key, item);
  const state = storage.getStore();
  if (!state) return;
  state.used[key] = item;
  if (state.stored) state.dirty = true;
}
