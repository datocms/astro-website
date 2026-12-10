import { findForPage, sha256, storeForPage } from './pageCache';
import { EXPRESSIVE_CODE_CONFIG, EXPRESSIVE_CODE_VERSION, SHIKI_VERSION } from './versions';

/*
 * The cache of the HTML of a Markdown text that has code blocks. Each
 * Markdown processor has its own instance of Expressive Code, and the first
 * block of a language in an isolate of the Worker is slow. Thus the HTML is
 * in the cache of the page (`./pageCache`). A text with no code block is
 * fast, and does not go in the cache.
 */

// Change this number when the HTML of a text changes for the same Markdown:
// a change to the plugins of a Markdown processor. A change to
// `ec.config.mjs` gives new keys without it (`./versions`).
const CACHE_VERSION = 1;

// The languages that each processor has compiled in this isolate.
const compiledLangs = new Map<string, Set<string>>();

// The language of each fenced code block of a text ('' for no language).
function fenceLanguages(content: string) {
  return Array.from(content.matchAll(/^[ \t]*(?:```+|~~~+)[ \t]*([\w+#.-]*)/gm), (m) => m[1] ?? '');
}

/**
 * The HTML of a Markdown text. `processor` is the name of the processor: the
 * same text gives a different HTML with a different processor.
 */
export async function cachedMarkdown(
  processor: string,
  content: string,
  render: () => Promise<string>,
): Promise<string> {
  const langs = fenceLanguages(content);
  if (langs.length === 0) return render();

  let compiled = compiledLangs.get(processor);
  if (!compiled) {
    compiled = new Set();
    compiledLangs.set(processor, compiled);
  }

  const versions = `${CACHE_VERSION}:${EXPRESSIVE_CODE_VERSION}:${SHIKI_VERSION}:${EXPRESSIVE_CODE_CONFIG}`;
  const key = `markdown:${processor}:${versions}:${await sha256(content)}`;
  const warm = langs.every((lang) => compiled.has(lang));

  const known = await findForPage<string>(key, warm);
  if (known !== undefined) return known;

  const html = await render();
  langs.forEach((lang) => compiled.add(lang));
  storeForPage(key, html);
  return html;
}
