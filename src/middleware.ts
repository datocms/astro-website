import { stripStega } from '@datocms/astro';
import type { MiddlewareHandler } from 'astro';
import { DEPLOYMENT_DESTINATION, SECRET_API_TOKEN } from 'astro:env/server';
import { sequence } from 'astro:middleware';
import { parse } from 'node-html-parser';
// Not from the barrel: see the note in the file.
import { drawPixelEmojis } from './components/PixelEmoji/html';
import { withPageCache } from './lib/code/pageCache';
import { baseUrl, isDraftModeEnabled } from './lib/draftMode';
import { IMAGE_ENDPOINT_ROUTE_PATTERN, sandboxImageEndpointResponse } from './lib/imageEndpoint';
import { convertHtmlToMarkdown } from './lib/llmtxt';
import logToRollbar from './lib/logToRollbar';
import { markdownRedirect } from './lib/redirects';
import apiCatalog from './documents/well-known/api-catalog.json?raw';
import mcpServerCard from './documents/well-known/mcp.json?raw';
import agentSkillsIndex from './documents/well-known/agent-skills/index.json?raw';
import authMarkdown from './documents/well-known/auth.md?raw';

export const rollbar: MiddlewareHandler = async ({ request, params }, next) => {
  try {
    return await next();
  } catch (e) {
    logToRollbar(e, { request, context: { params } });
    throw e;
  }
};

const ONE_YEAR = 60 * 60 * 24 * 365;

const SHORT_MAX_AGE = 5 * 60;

// A 404 stays in the cache for this time, in seconds.
const NOT_FOUND_MAX_AGE = 60;

// 16 KB, less a margin for the path tag and the version tag.
const MAX_CACHE_TAG_LENGTH = 15_000;

/*
 * The bridge from the tags of the origin to the cache of Astro, and the
 * cache policy of each response.
 *
 * `executeQuery` and the data sources write the tags of a response in the
 * header `datocms-cache-tags` and in `locals.cacheTags` (`~/lib/surrogateKeys`).
 * This step gives them to `cache.set()`, and the cache provider of the
 * adapter writes the headers of the host (`Cache-Tag` on Cloudflare).
 *
 * A page streams, thus a query in a layout or in a component runs after Astro
 * makes the headers of the response: its tags are only in the locals. Reading
 * the body first makes all the queries run.
 *
 * The policy:
 * - A draft and an error of the server are never in the cache.
 * - A response with tags stays for one year. A purge of a tag removes it.
 * - A page with no tags shows no data of the CMS and no data source. It stays
 *   for one year too: only a deploy changes it, and a deploy starts the cache
 *   again (the version tag).
 * - A 404 stays for one minute. Thus many requests for a path that does not
 *   exist do not all run the Worker, and a new page shows after that time.
 * - All other responses keep the policy that their route set.
 */
export const cacheTags: MiddlewareHandler = async (context, next) => {
  let response = await next();

  const contentType = response.headers.get('content-type') || '';
  const isPage = contentType.includes('text/html') || contentType.includes('text/markdown');

  if (contentType.includes('text/html')) {
    response = new Response(await response.arrayBuffer(), response);
  }

  // The tags go to the cache, not to the visitor: on a large page the header
  // is more than 10 KB.
  const headerTags = response.headers.get('datocms-cache-tags');
  response.headers.delete('datocms-cache-tags');
  response.headers.delete('surrogate-key');
  response.headers.delete('surrogate-control');

  if (isDraftModeEnabled(context.request) || response.status >= 500) {
    context.cache.set(false);
    return response;
  }

  const isGet = context.request.method === 'GET';
  const tagList = [
    ...new Set([...(headerTags ? headerTags.split(' ') : []), ...(context.locals.cacheTags ?? [])]),
  ];

  if (response.status === 404) {
    // The page of the 404 has the tags of its layout, but no tag tells that
    // the path now has a page. Thus the tags do not make it stay longer.
    // No `swr`: after this time, the next request sees the new page.
    if (isGet) context.cache.set({ maxAge: NOT_FOUND_MAX_AGE });
  } else if (tagList.length > 0) {
    // Cloudflare reads at most 16 KB of `Cache-Tag`, and drops the tags after
    // that limit: a purge of a lost tag does not reach the page. Thus a page
    // with too many tags stays in the cache for a short time only. The margin
    // is for the tags that the provider adds (the path and the version).
    if (tagList.join(',').length > MAX_CACHE_TAG_LENGTH) {
      console.warn(
        `${context.url.pathname} has ${tagList.length} cache tags, more than Cloudflare reads: cached for ${SHORT_MAX_AGE} s`,
      );
      context.cache.set({ maxAge: SHORT_MAX_AGE, swr: 60 });
    } else {
      context.cache.set({ maxAge: ONE_YEAR, swr: 60, tags: tagList });
    }
  } else if (isGet && response.status === 200 && isPage) {
    context.cache.set({ maxAge: ONE_YEAR, swr: 60 });
  }

  return response;
};

/*
 * The cache of the highlighted code of a page (`~/lib/code/pageCache`). The
 * render of the page runs with the state of the cache. This step is before
 * `cacheTags` in the sequence, and `cacheTags` reads the full body: thus the
 * render is complete when `next()` returns, and the cache can write to KV.
 */
export const codeCache: MiddlewareHandler = (context, next) => {
  if (context.request.method !== 'GET') return next();

  return withPageCache(context.url.pathname, async (flush) => {
    const response = await next();
    await flush();
    return response;
  });
};

/*
 * Only the production site goes in the search engines. The other hosts (the
 * next site before its release, the draft hosts) have the same pages and
 * canonical URLs to themselves.
 */
export const noindex: MiddlewareHandler = async (context, next) => {
  const response = await next();

  if (DEPLOYMENT_DESTINATION === 'production' && !isDraftModeEnabled(context.request)) {
    return response;
  }

  // A copy: the headers of a redirect response are immutable.
  const indexless = new Response(response.body, response);
  indexless.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return indexless;
};

const wellKnownFiles: Record<string, { body: string; contentType: string }> = {
  '/.well-known/api-catalog': { body: apiCatalog, contentType: 'application/linkset+json' },
  '/.well-known/mcp.json': { body: mcpServerCard, contentType: 'application/json' },
  '/.well-known/agent-skills/index.json': {
    body: agentSkillsIndex,
    contentType: 'application/json',
  },
  '/.well-known/auth.md': { body: authMarkdown, contentType: 'text/markdown; charset=utf-8' },
};

export const wellKnown: MiddlewareHandler = ({ url }, next) => {
  const file = wellKnownFiles[url.pathname];
  if (!file) return next();

  const headers = new Headers({
    'Content-Type': file.contentType,
    'Surrogate-Control': 'max-age=31536000',
  });

  // RFC 9727 §2: HEAD must include Link headers for catalog discovery.
  // §4.2: Linkset representing an API catalog SHOULD declare the profile.
  if (url.pathname === '/.well-known/api-catalog') {
    headers.set(
      'Content-Type',
      'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
    );
    headers.append(
      'Link',
      '</.well-known/api-catalog>; rel="self"; type="application/linkset+json"',
    );
  }

  return new Response(file.body, { headers });
};

export const security: MiddlewareHandler = async (context, next) => {
  let response = await next();

  if (context.routePattern === IMAGE_ENDPOINT_ROUTE_PATTERN) {
    // The image endpoint serves content that we do not control, so it gets a
    // stricter policy than our own pages. See `~/lib/imageEndpoint`.
    response = sandboxImageEndpointResponse(response);
  } else {
    response.headers.set(
      'content-security-policy',
      'frame-ancestors https://datocms.admin.datocms.com https://cms.datocms.com https://plugins-cdn.datocms.com http://localhost:3002 http://localhost:3000',
    );
  }

  response.headers.set('strict-transport-security', 'max-age=63072000; includeSubdomains; preload');

  // ronak: point agents at our machine-readable resources
  if ((response.headers.get('content-type') || '').includes('text/html')) {
    response.headers.append('link', '</sitemap.xml>; rel="sitemap"; type="application/xml"');
    response.headers.append('link', '</.well-known/api-catalog>; rel="api-catalog"');
  }

  return response;
};

/*
 * Draws the emojis of each HTML page as pixel drawings (see
 * ~/components/PixelEmoji/html.ts). This step is before the steps that make
 * the Markdown version of a page: the Markdown keeps the characters.
 */
export const pixelEmojis: MiddlewareHandler = async (_context, next) => {
  const response = await next();

  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;

  const headers = new Headers(response.headers);
  headers.delete('content-length');

  return new Response(await drawPixelEmojis(await response.text()), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

const routesWithNoAuth = [
  '/up',
  '/landing-pages/cookieConsent.js',
  '/_image',
  '/favicon.ico',
  '/favicon.svg',
  '/apple-touch-icon.png',
];

// The pages preload the fonts without the token. If a font needs auth, the
// browser shows a login prompt on a page that has a correct token.
const prefixesWithNoAuth = ['/fonts/'];

export const basicAuth: MiddlewareHandler = (context, next) => {
  if (
    routesWithNoAuth.includes(context.url.pathname) ||
    prefixesWithNoAuth.some((prefix) => context.url.pathname.startsWith(prefix)) ||
    // The dev server runs with the vars of wrangler.jsonc, thus
    // DEPLOYMENT_DESTINATION is not `development` there.
    import.meta.env.DEV ||
    !isDraftModeEnabled(context.request)
  ) {
    return next();
  }

  const basicAuth = context.request.headers.get('authorization');

  if (basicAuth) {
    const authValue = basicAuth.split(' ')[1];

    if (authValue) {
      const [user, pwd] = Buffer.from(authValue, 'base64').toString('utf-8').split(':');

      if (user === 'dato' && pwd === SECRET_API_TOKEN) {
        return next();
      }
    }
  } else if (context.url.searchParams.get('token') === SECRET_API_TOKEN) {
    return next();
  }

  return new Response('Auth required', {
    status: 401,
    headers: {
      'WWW-authenticate': 'Basic realm="Secure Area"',
    },
  });
};

export const markdownProxy: MiddlewareHandler = async (context, next) => {
  const pathname = context.url.pathname;

  // Check if the request is for a .md version (llmstxt.org spec)
  // Handles both /page.html.md and /index.html.md patterns
  if (pathname.endsWith('.md')) {
    try {
      // Remove the .md extension to get the path of the HTML page
      const htmlPathPlusSearch = pathname.slice(0, -3) + context.url.search;
      const htmlUrl = new URL(htmlPathPlusSearch, baseUrl(context.request));

      // When the page moved, send the Markdown URL to the Markdown version of
      // the new page. `next()` does not apply the redirects of the config: it
      // gives a 404 for them.
      const movedTo = markdownRedirect(pathname.slice(0, -3));
      if (movedTo) {
        return new Response(null, {
          status: 301,
          headers: { Location: movedTo + context.url.search },
        });
      }

      // Render the HTML page in this same request, with no fetch. A Worker
      // that fetches its own hostname does not reach itself.
      const htmlResponse = await next(htmlPathPlusSearch);

      // Only an HTML page has a Markdown version
      const contentType = htmlResponse.headers.get('content-type') || '';
      if (!htmlResponse.ok || !contentType.includes('text/html')) {
        return htmlResponse.ok ? new Response('Not found', { status: 404 }) : htmlResponse;
      }

      // Get the HTML content
      const htmlContent = await htmlResponse.text();

      // Convert HTML to Markdown
      const markdown = convertHtmlToMarkdown(stripStega(htmlContent), htmlUrl.href);

      // Copy cache-related headers from the HTML response
      const headers = new Headers({ 'Content-Type': 'text/markdown; charset=utf-8' });

      const headersToCopy = ['cache-control', 'datocms-cache-tags', 'surrogate-control'];
      for (const header of headersToCopy) {
        const value = htmlResponse.headers.get(header);
        if (value) {
          headers.set(header, value);
        }
      }

      return new Response(markdown, {
        status: 200,
        headers,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return new Response(`Error converting to markdown: ${errorMessage}`, {
        status: 500,
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
      });
    }
  }

  // Not a .md request, continue with normal flow
  return next();
};

export const contentNegotiation: MiddlewareHandler = async (context, next) => {
  const accept = context.request.headers.get('accept') || '';
  const wantsMarkdown = accept.includes('text/markdown');

  const response = await next();
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('text/html')) {
    return response;
  }

  // The cache keeps a different version for each value of Accept
  response.headers.append('vary', 'Accept');

  if (!wantsMarkdown) {
    return response;
  }

  const htmlContent = await response.text();
  const markdown = convertHtmlToMarkdown(stripStega(htmlContent), context.url.href);

  const headers = new Headers({ 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' });

  for (const header of ['cache-control', 'datocms-cache-tags', 'surrogate-control']) {
    const value = response.headers.get(header);
    if (value) headers.set(header, value);
  }

  return new Response(markdown, { status: 200, headers });
};

export const propagateToken: MiddlewareHandler = async (context, next) => {
  const token = context.url.searchParams.get('token');
  if (!token) return next();

  const response = await next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return response;

  const html = await response.text();
  const root = parse(html);
  const origin = context.url.origin;

  for (const a of root.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (!href) continue;
    if (/^(#|mailto:|tel:|javascript:|data:)/i.test(href)) continue;

    try {
      const url = new URL(href, context.url);
      if (url.origin !== origin) continue;
      if (url.searchParams.has('token')) continue;
      url.searchParams.set('token', token);
      const isRelative = !/^https?:\/\//i.test(href);
      a.setAttribute('href', isRelative ? url.pathname + url.search + url.hash : url.toString());
    } catch {
      // ignore malformed hrefs
    }
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');

  return new Response(root.toString(), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const onRequest = sequence(
  rollbar,
  noindex,
  codeCache,
  cacheTags,
  pixelEmojis,
  wellKnown,
  markdownProxy,
  security,
  basicAuth,
  propagateToken,
  contentNegotiation,
);
