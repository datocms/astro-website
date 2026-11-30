/**
 * Hardening for Astro's image endpoint.
 *
 * The endpoint fetches a file from another host and serves it back from our own
 * origin. The `image` setting in `astro.config.ts` says which hosts: Mux, and
 * the part of `www.datocms-assets.com` that holds the files of our own DatoCMS
 * project.
 *
 * That list is the first protection. This file is the second one, for the day
 * the list is too wide again: it used to allow all of `www.datocms-assets.com`,
 * where anyone with a free DatoCMS account can upload files.
 *
 * Astro does not re-encode SVG sources: it returns them unchanged, as
 * `image/svg+xml`. Without a sandbox, a browser that opens such a response in a
 * tab treats it as a document of our origin and runs its `<script>`.
 */

/**
 * `routePattern` of the image endpoint. This is Astro's default for
 * `image.endpoint.route`: keep the two in sync if that option is ever set.
 *
 * Match on the route pattern, not on `url.pathname`: the endpoint also answers
 * to `/%5Fimage`, `//_image` and `/x/../_image`.
 */
export const IMAGE_ENDPOINT_ROUTE_PATTERN = '/_image';

/**
 * The policy that the asset host sends with its own files. Each part has a job:
 *
 * - `sandbox` stops scripts and gives the response an opaque origin, so an SVG
 *   opened in a tab is displayed but can do nothing as www.datocms.com.
 * - `default-src 'none'` is the default for every kind of content, scripts
 *   included: nothing may run and nothing may be loaded.
 * - `style-src 'unsafe-inline'` is the one exception to that default. It lets a
 *   file use its own `<style>` and `style=""`, which many SVGs need to look
 *   right. It allows styles only, not scripts.
 * - `form-action 'none'` stops forms from sending data anywhere.
 *
 * Browsers apply this only when the response is opened as a document. It has no
 * effect on an image that a page shows with `<img>`.
 */
const SANDBOX_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; sandbox";

/**
 * Makes a response of the image endpoint inert when a browser opens it as a
 * document. The body, SVG included, is served unchanged.
 *
 * It returns a new response and does not change the one it gets. On Cloudflare
 * the image endpoint keeps its responses in the cache of the Worker, and the
 * headers of a response that comes from that cache cannot be changed: `set()`
 * throws, and the request ends with a 500.
 */
export function sandboxImageEndpointResponse(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('content-security-policy', SANDBOX_CSP);
  headers.set('x-content-type-options', 'nosniff');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
