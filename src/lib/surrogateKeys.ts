import type { AstroGlobal } from 'astro';
import { uniq } from 'lodash-es';
import { isDraftModeEnabled } from './draftMode';

export type Context =
  | AstroGlobal
  | {
      request: Request;
      responseHeaders: Headers;
      // The locals of the request. Give them when the caller has them: the
      // tags of a query that runs in a component go only there.
      locals?: App.Locals;
    };

export function augmentResponseHeadersWithSurrogateKeys(
  newSurrogateKeys: string[],
  context: Context,
) {
  const draftModeEnabled = isDraftModeEnabled('request' in context ? context.request : context);

  const responseHeaders =
    'responseHeaders' in context ? context.responseHeaders : context.response.headers;

  const surrogateKeyHeaderName = draftModeEnabled ? 'debug-surrogate-key' : 'surrogate-key';
  const existingSurrogateKeys = responseHeaders.get(surrogateKeyHeaderName)?.split(' ') ?? [];
  const finalSurrogateKeys = uniq([...existingSurrogateKeys, ...newSurrogateKeys]).join(' ');

  responseHeaders.set(surrogateKeyHeaderName, finalSurrogateKeys);

  // Astro copies the headers of the response when the frontmatter of the page
  // ends. A query that runs after that moment (in a component, or in a page
  // that a different page renders as a component) writes its tags too late:
  // the response does not get them. The locals stay the same object for the
  // full request, thus the middleware reads the tags from there too.
  if (context.locals) {
    context.locals.cacheTags ??= new Set();
    for (const key of newSurrogateKeys) {
      context.locals.cacheTags.add(key);
    }
  }

  if (draftModeEnabled) {
    responseHeaders.set('cache-control', 'private');
  } else {
    responseHeaders.set('datocms-cache-tags', finalSurrogateKeys);

    responseHeaders.set(
      'surrogate-control',
      'max-age=31536000, stale-while-revalidate=60, stale-if-error=86400',
    );
  }
}
