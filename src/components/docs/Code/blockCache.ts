import { readCachedText, sha256, writeCachedText } from '~/lib/code/pageCache';
import {
  EXPRESSIVE_CODE_CONFIG,
  EXPRESSIVE_CODE_VERSION,
  SHIKI_VERSION,
} from '~/lib/code/versions';

/*
 * The cache of the code blocks of the docs. Expressive Code makes the HTML of
 * a block, and the cache of the page keeps it (`~/lib/code/pageCache`): a new
 * isolate of the Worker reads the blocks of a page from KV, and does not
 * compile the grammars.
 *
 * Expressive Code puts the link of its stylesheet and of its script in the
 * first block that it renders for a page. These tags change with a deploy,
 * and the first block of a page can come from the cache. Thus the cache
 * keeps a block without the tags, and the first block of each page gets
 * them again. KV keeps the tags of each version of the Worker.
 */

// Change this number when the HTML of a block changes for the same props.
// A change to `ec.config.mjs` or a new version of Expressive Code or Shiki
// gives new keys without it (`~/lib/code/versions`).
const CACHE_VERSION = 1;

/** The state of the code blocks of one page, in the locals of the request. */
export type PageCodeState = {
  // A block of the page is the first one: it has the tags.
  firstClaimed: boolean;
  // The tags, when Expressive Code gave them to a block of this page.
  tags: Promise<string>;
  resolveTags: (tags: string) => void;
};

export function pageCodeState(locals: App.Locals): PageCodeState {
  if (!locals.docsCode) {
    let resolveTags: (tags: string) => void = () => undefined;
    const tags = new Promise<string>((resolve) => {
      resolveTags = resolve;
    });
    locals.docsCode = { firstClaimed: false, tags, resolveTags };
  }
  return locals.docsCode;
}

// The languages that Expressive Code has compiled in this isolate.
const compiledLangs = new Set<string>();

export const isCompiled = (language: string | undefined) => compiledLangs.has(language ?? '');
export const markCompiled = (language: string | undefined) => compiledLangs.add(language ?? '');

/** The key of a block: the same props always give the same HTML. */
export async function blockKey(props: Record<string, unknown>) {
  const hash = await sha256(JSON.stringify(props));
  const versions = `${CACHE_VERSION}:${EXPRESSIVE_CODE_VERSION}:${SHIKI_VERSION}`;
  return `block:${versions}:${EXPRESSIVE_CODE_CONFIG}:${hash}`;
}

// The stylesheet and the script of Expressive Code (`/_astro/ec.<hash>.css`
// and `/_astro/ec.<hash>.js`).
const TAGS =
  /<link rel="stylesheet" href="[^"]*\/ec\.[\w-]+\.css"\s*\/?>|<script type="module" src="[^"]*\/ec\.[\w-]+\.js"><\/script>/g;

/** Divide the HTML of a block into the tags of Expressive Code and the block. */
export function splitTags(html: string) {
  const tags = html.match(TAGS)?.join('') ?? '';
  return { tags, block: tags ? html.replace(TAGS, '') : html };
}

/** Put the tags in a block, as its first children. */
export function joinTags(block: string, tags: string) {
  return block.replace(/^(\s*<div[^>]*>)/, `$1${tags}`);
}

// The tags of this version of the Worker.
let knownTags: string | undefined;

async function tagsKey() {
  try {
    const { env } = await import('cloudflare:workers');
    const version = env.CF_VERSION_METADATA?.id;
    return version ? `tags:${EXPRESSIVE_CODE_VERSION}:${version}` : undefined;
  } catch {
    return undefined;
  }
}

/** The tags, if this isolate or KV knows them. */
export async function findTags(): Promise<string | undefined> {
  if (knownTags) return knownTags;
  const key = await tagsKey();
  const stored = key ? await readCachedText(key) : null;
  if (stored) knownTags = stored;
  return knownTags;
}

/** The tags, if this isolate knows them. */
export const tagsOfIsolate = () => knownTags;

/** Keep the tags that Expressive Code gave. */
export async function rememberTags(tags: string) {
  if (knownTags === tags) return;
  knownTags = tags;
  const key = await tagsKey();
  if (key) await writeCachedText(key, tags);
}
