/**
 * Hardening for Astro's image endpoint.
 *
 * The endpoint fetches a file from one of the hosts in `image.domains` and
 * serves it back from our own origin. One of those hosts is
 * `www.datocms-assets.com`, where anyone with a free DatoCMS account can upload
 * files, so what the endpoint returns is untrusted content served as
 * www.datocms.com.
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
 * document. The response itself, SVG included, is served unchanged.
 */
export function sandboxImageEndpointResponse(response: Response): void {
  response.headers.set('content-security-policy', SANDBOX_CSP);
  response.headers.set('x-content-type-options', 'nosniff');
}
