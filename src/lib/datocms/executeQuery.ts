import {
  rawExecuteQueryWithAutoPagination,
  type ExecuteQueryOptions as CdaExecuteQueryOptions,
} from '@datocms/cda-client';
import type { AstroGlobal } from 'astro';
import { DATOCMS_API_TOKEN, DATOCMS_ENVIRONMENT } from 'astro:env/server';
import type { TadaDocumentNode } from 'gql.tada';
import { print } from 'graphql';
import { isDraftModeEnabled } from '~/lib/draftMode';
import { augmentResponseHeadersWithSurrogateKeys } from '../surrogateKeys';

/**
 * Executes a GraphQL query using the DatoCMS Content Delivery API, using a
 * different API token depending on whether we want to fetch draft content or
 * published.
 */
export async function executeQuery<Result, Variables>(
  Astro: AstroGlobal,
  query: TadaDocumentNode<Result, Variables>,
  options?: Pick<CdaExecuteQueryOptions<Variables>, 'variables'>,
) {
  return executeQueryOutsideAstro(query, {
    ...options,
    request: Astro.request,
    responseHeaders: Astro.response.headers,
    locals: Astro.locals,
  });
}

export async function executeQueryOutsideAstro<Result, Variables>(
  query: TadaDocumentNode<Result, Variables>,
  options: Pick<CdaExecuteQueryOptions<Variables>, 'variables'> & {
    request: Request;
    responseHeaders: Headers;
    locals?: App.Locals;
  },
) {
  const draftModeEnabled = isDraftModeEnabled(options.request);

  try {
    const [result, datocmsGraphqlResponse] = await rawExecuteQueryWithAutoPagination(query, {
      ...options,
      returnCacheTags: true,
      excludeInvalid: true,
      includeDrafts: draftModeEnabled,
      token: DATOCMS_API_TOKEN,
      environment: DATOCMS_ENVIRONMENT,
      ...(draftModeEnabled ? { contentLink: 'v1', baseEditingUrl: 'https://cms.datocms.com' } : {}),
    });

    const newCacheTags = datocmsGraphqlResponse.headers.get('x-cache-tags')!.split(' ');

    augmentResponseHeadersWithSurrogateKeys(newCacheTags, {
      request: options.request,
      responseHeaders: options.responseHeaders,
      locals: options.locals,
    });

    return result;
  } catch (e) {
    console.log(print(query));
    throw e;
  }
}
