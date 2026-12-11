import { DRAFT_MODE_HOSTNAME, SECRET_API_TOKEN } from 'astro:env/server';

/**
 * Gets the draft version of a page of the website. The token lets the
 * request through the basic auth of the draft host.
 */
export async function fetchDraftPage(websitePath: string): Promise<Response> {
  const pageUrl = new URL(websitePath, `https://${DRAFT_MODE_HOSTNAME}/`);
  pageUrl.searchParams.set('token', SECRET_API_TOKEN);

  // A Worker cannot fetch a hostname of its zone that a Worker serves. The
  // service binding DRAFT_SITE reaches the Worker of the draft host.
  const { env } = await import('cloudflare:workers');
  return env.DRAFT_SITE ? env.DRAFT_SITE.fetch(pageUrl.toString()) : fetch(pageUrl);
}
