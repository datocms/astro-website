import { LRUCache } from 'lru-cache';
import { createCssVariablesTheme, createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

/*
 * Syntax highlighting for CodeSnippetPreview, with Shiki, when the page
 * renders: no script in the browser. The theme gives each token a CSS
 * variable, not a colour (--shiki-token-keyword…), and the component maps
 * the variables to the tokens of the site (src/styles/tokens.css, "Code").
 * The JavaScript engine of regular expressions runs in Cloudflare Workers,
 * where the WASM one does not.
 *
 * The first snippet of a language in an isolate of the Worker is slow: Shiki
 * compiles the regular expressions of the grammar (more than 100 ms of CPU
 * for TypeScript). Thus the lines of each snippet are also in KV, and a new
 * isolate reads them from there. When an isolate has compiled a language, it
 * highlights the next snippets of that language itself: this is then faster
 * than a read from KV.
 */

// Change this number when the lines of a snippet change for the same code
// (the theme, the languages, the GraphQL rule below).
const CACHE_VERSION = 1;

// The installed version of Shiki. A new version can give different lines,
// thus it is part of the keys. `highlight.test.ts` fails when this value is
// not the installed version.
export const SHIKI_VERSION = '4.6.0';

// A snippet that no page shows leaves KV after this time, in seconds.
const CACHE_TTL = 60 * 60 * 24 * 30;

// The lines of the snippets that this isolate read or made.
const memo = new LRUCache<string, HighlightedToken[][]>({ max: 500 });

// The languages that this isolate has compiled.
const compiledLangs = new Set<CodeLang>();

async function cacheKey(code: string, lang: CodeLang) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0'));
  return `highlight:${CACHE_VERSION}:${SHIKI_VERSION}:${lang}:${hash.join('')}`;
}

// KV is a cache only: with no binding (local dev without it) or with an
// error, the isolate highlights the snippet itself.
async function readFromKv(key: string) {
  try {
    const { env } = await import('cloudflare:workers');
    return (await env.DATA_SOURCES?.get<HighlightedToken[][]>(key, 'json')) ?? null;
  } catch {
    return null;
  }
}

async function writeToKv(key: string, lines: HighlightedToken[][]) {
  try {
    const { env, waitUntil } = await import('cloudflare:workers');
    const write = env.DATA_SOURCES?.put(key, JSON.stringify(lines), { expirationTtl: CACHE_TTL });
    // The response does not wait for the write.
    if (write) waitUntil(write.catch(() => undefined));
  } catch {
    // No Workers runtime: there is no KV.
  }
}

/** The languages a snippet can be in. */
export type CodeLang =
  'graphql' | 'json' | 'ts' | 'tsx' | 'shell' | 'http' | 'vue' | 'svelte' | 'astro';

const theme = createCssVariablesTheme({ name: 'site', variablePrefix: '--shiki-' });

let highlighter: Promise<HighlighterCore> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [theme],
    langs: [
      import('shiki/langs/graphql.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/shellscript.mjs'),
      import('shiki/langs/http.mjs'),
      import('shiki/langs/vue.mjs'),
      import('shiki/langs/svelte.mjs'),
      import('shiki/langs/astro.mjs'),
    ],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

const LANG: Record<CodeLang, string> = {
  graphql: 'graphql',
  json: 'json',
  ts: 'typescript',
  tsx: 'tsx',
  shell: 'shellscript',
  http: 'http',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
};

/** A token of a line: its text and the CSS variable of its colour. */
export interface HighlightedToken {
  text: string;
  color?: string;
}

/**
 * The lines of a snippet, each a list of tokens. The isolate keeps the
 * result: do not change it.
 */
export async function highlight(code: string, lang: CodeLang): Promise<HighlightedToken[][]> {
  const key = await cacheKey(code, lang);

  const known = memo.get(key);
  if (known) return known;

  if (!compiledLangs.has(lang)) {
    const stored = await readFromKv(key);
    if (stored) {
      memo.set(key, stored);
      return stored;
    }
  }

  const lines = await highlightWithShiki(code, lang);
  compiledLangs.add(lang);
  memo.set(key, lines);
  await writeToKv(key, lines);
  return lines;
}

async function highlightWithShiki(code: string, lang: CodeLang): Promise<HighlightedToken[][]> {
  const shiki = await getHighlighter();
  const toLines = (text: string, as: string) =>
    shiki
      .codeToTokens(text, { lang: as, theme: 'site' })
      .tokens.map((line) => line.map(({ content, color }) => ({ text: content, color })));

  const source = code.replace(/\n$/, '');
  const lines = toLines(source, LANG[lang]);
  if (lang === 'graphql') return lines;

  // Shiki shows a template string as one string, in TypeScript and in the
  // script of a Vue, Svelte or Astro file. A line that ends with
  // "/* GraphQL */ `" starts a GraphQL query, and a line that starts with
  // "`" ends it: the lines between them get the colours of GraphQL.
  const text = source.split('\n');
  for (let start = 0; start < text.length; start++) {
    if (!/\/\* GraphQL \*\/ `$/.test(text[start]!)) continue;
    const end = text.findIndex((line, i) => i > start && line.trimStart().startsWith('`'));
    if (end < 0) break;
    const query = toLines(text.slice(start + 1, end).join('\n'), LANG.graphql);
    lines.splice(start + 1, end - start - 1, ...query);
    start = end;
  }
  return lines;
}
