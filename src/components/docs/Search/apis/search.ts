import { KNOWLEDGE_BASE_URL } from 'astro:env/client';
import ky, { HTTPError } from 'ky';
import type { Result } from '../types';
import { highlight } from './highlight';

const ENDPOINT = `${KNOWLEDGE_BASE_URL}/search`;

type SearchResponse = {
  query: string;
  /** True when the best result has a low relevance score. */
  lowConfidence?: boolean;
  results: Array<{
    url?: string;
    label?: string;
    source?: string;
    snippet?: string;
    date?: string;
  }>;
};

export type WebsiteResult = Result & { source?: string };

export type WebsiteSearch = {
  results: WebsiteResult[];
  /** The server is not sure that the results match the query. */
  lowConfidence: boolean;
  /** The server refused the request: too many requests in one minute. */
  rateLimited: boolean;
};

export type SearchFilter = { include: string[] } | { exclude: string[] };

function splitLabel(label: string): { category?: string; title: string } {
  const idx = label.indexOf(' — ');
  if (idx === -1) return { title: label };
  return { category: label.slice(0, idx), title: label.slice(idx + 3) };
}

const cache = new Map<string, WebsiteSearch>();

export async function searchInWebsite(
  query: string,
  filter: SearchFilter,
  signal?: AbortSignal,
): Promise<WebsiteSearch> {
  const filterKey =
    'include' in filter
      ? `in=${[...filter.include].sort().join(',')}`
      : `ex=${[...filter.exclude].sort().join(',')}`;
  const cacheKey = `${query}|${filterKey}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const searchParams: Record<string, string> = { q: query };
  if ('include' in filter) searchParams.source = filter.include.join(',');
  else searchParams.exclude = filter.exclude.join(',');

  try {
    const { results, lowConfidence } = await ky
      .get<SearchResponse>(ENDPOINT, { searchParams, signal })
      .json();

    const seen = new Set<string>();
    const out: WebsiteResult[] = [];
    for (const r of results) {
      if (!r.url || seen.has(r.url)) continue;
      seen.add(r.url);
      const { category, title } = splitLabel(r.label ?? r.url);
      out.push({
        url: r.url,
        title,
        category,
        source: r.source,
        blurb: r.snippet ? highlight(r.snippet, query) : undefined,
        date: r.date,
      });
    }
    const search = { results: out, lowConfidence: lowConfidence === true, rateLimited: false };
    cache.set(cacheKey, search);
    return search;
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    console.error(`Error searching DatoCMS docs: ${error}`);
    const rateLimited = error instanceof HTTPError && error.response.status === 429;
    return { results: [], lowConfidence: false, rateLimited };
  }
}
