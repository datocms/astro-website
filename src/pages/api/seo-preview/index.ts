import { buildClient, type RawApiTypes } from '@datocms/cma-client';
import type { APIRoute } from 'astro';
import { PUBLIC_HOSTNAME } from 'astro:env/client';
import { DATOCMS_API_TOKEN, DRAFT_MODE_HOSTNAME, SECRET_API_TOKEN } from 'astro:env/server';
import { recordToWebsiteRoute } from '~/lib/datocms/recordInfo';
import { extractSeoPreview, type SeoPreview } from '~/lib/datocms/seoPreview';
import { fetchDraftPage } from '../_draftPage';
import { handleUnexpectedError, invalidRequestResponse, json, withCORS } from '../_utils';

export const OPTIONS: APIRoute = () => {
  return new Response('OK', withCORS());
};

type SeoPreviewResponse = {
  seoPreview: SeoPreview | null;
  basedOn: 'item';
};

/**
 * This route handler implements the SEO Previews endpoint of the "Web
 * Previews" plugin. The SEO field of the CMS shows the share tags that the
 * website really gives, with the generated card of the page.
 *
 * The handler reads the saved record only, thus it ignores `form` of the
 * request and always answers `basedOn: 'item'`.
 */
export const POST: APIRoute = async ({ url, request }) => {
  try {
    const token = url.searchParams.get('token');

    if (token !== SECRET_API_TOKEN) {
      return invalidRequestResponse('Invalid token', 401);
    }

    const { item, itemType, environmentId } = (await request.json()) as {
      // The record is null when the editor did not save it yet.
      item: RawApiTypes.Item | null;
      itemType: RawApiTypes.ItemType;
      environmentId: string;
    };

    const noPreview: SeoPreviewResponse = { seoPreview: null, basedOn: 'item' };

    if (!item) {
      return json(noPreview, withCORS());
    }

    const client = buildClient({
      apiToken: DATOCMS_API_TOKEN,
      environment: environmentId,
    });

    const websitePath = await recordToWebsiteRoute({
      item,
      itemTypeApiKey: itemType.attributes.api_key,
      client,
    });

    if (!websitePath) {
      return json(noPreview, withCORS());
    }

    const pageResponse = await fetchDraftPage(websitePath);

    if (!pageResponse.ok) {
      console.error(
        `[seo-preview] Invalid status for ${websitePath} (record #${item.id}): ${pageResponse.status}`,
      );
      return json(noPreview, withCORS());
    }

    const response: SeoPreviewResponse = {
      seoPreview: extractSeoPreview(await pageResponse.text(), {
        websitePath,
        // Local dev has no PUBLIC_HOSTNAME. The dev server serves the card too.
        publicOrigin: PUBLIC_HOSTNAME ? `https://${PUBLIC_HOSTNAME}` : url.origin,
        draftHostname: DRAFT_MODE_HOSTNAME,
      }),
      basedOn: 'item',
    };

    return json(response, withCORS());
  } catch (error) {
    return handleUnexpectedError(request, error);
  }
};
