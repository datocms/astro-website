import type { APIRoute } from 'astro';
import { serveUiFont } from '~/lib/serveUiFont';
import { handleUnexpectedError } from '../api/_utils';

// The Worker has the list of the files that it serves (`FILES` in
// `workers/ui-fonts/src/index.js`). It sends 404 for a different name.
//
// The cache of the Worker keeps a file for the time of its `Cache-Control`
// header (`serveUiFont`): without `cache.set()`, each request for a font runs
// the Worker. An error and a 304 are not in the cache.
const ONE_DAY = 60 * 60 * 24;

export const GET: APIRoute = async ({ request, params, cache }) => {
  try {
    const response = await serveUiFont(request, params.file ?? '');
    if (response.status === 200) {
      cache.set({ maxAge: ONE_DAY, swr: 7 * ONE_DAY });
    }
    return response;
  } catch (error) {
    return handleUnexpectedError(request, error);
  }
};
