import { stripStega } from '@datocms/astro';
import { parse } from 'node-html-parser';

export type TwitterCard = 'summary' | 'summary_large_image';

/** The share tags of a page, in the format of the SEO Previews of the "Web Previews" plugin. */
export type SeoPreview = {
  title?: string;
  description?: string;
  url?: string;
  imageUrl?: string;
  twitterCard?: TwitterCard;
};

type Options = {
  /** The path of the page on the website. */
  websitePath: string;
  /** The origin of the public Worker (`https://` + `PUBLIC_HOSTNAME`). */
  publicOrigin: string;
  /** The host of the draft Worker (`DRAFT_MODE_HOSTNAME`), where the HTML comes from. */
  draftHostname: string;
};

/** The path of the generated card. The public Worker serves it too. */
const OG_CARD_PATHNAME = '/og-card/index.png';

/**
 * Reads the share tags from the HTML of the draft version of a page. The
 * values are the values that the public version of the page gives.
 */
export function extractSeoPreview(
  html: string,
  { websitePath, publicOrigin, draftHostname }: Options,
): SeoPreview {
  const root = parse(html);
  const head = root.querySelector('head') ?? root;

  const clean = (value: string | undefined) => {
    const stripped = value ? stripStega(value).trim() : '';
    return stripped || undefined;
  };

  const meta = (key: string) =>
    clean(
      head.querySelector(`meta[property="${key}"]`)?.getAttribute('content') ??
        head.querySelector(`meta[name="${key}"]`)?.getAttribute('content'),
    );

  const publicUrl = (value: string | undefined) => {
    if (!value) return undefined;
    try {
      const url = new URL(value, publicOrigin);
      return url.origin === publicOrigin ? url.toString() : undefined;
    } catch {
      return undefined;
    }
  };

  const twitterCard = meta('twitter:card');

  const preview: SeoPreview = {
    title: meta('og:title') ?? clean(head.querySelector('title')?.text),
    description: meta('og:description') ?? meta('description'),
    url:
      publicUrl(head.querySelector('link[rel="canonical"]')?.getAttribute('href')) ??
      publicUrl(meta('og:url')) ??
      new URL(websitePath, publicOrigin).toString(),
    imageUrl: reachableImageUrl(meta('og:image'), { publicOrigin, draftHostname }),
    twitterCard:
      twitterCard === 'summary' || twitterCard === 'summary_large_image' ? twitterCard : undefined,
  };

  return Object.fromEntries(
    Object.entries(preview).filter(([, value]) => value !== undefined),
  ) as SeoPreview;
}

/**
 * The browser of the editor loads the image from the origin of the CMS. The
 * draft host asks for basic auth, thus it refuses that request. The card
 * comes only from the `data` parameter of its URL, thus the public host
 * gives the same card.
 */
function reachableImageUrl(
  value: string | undefined,
  { publicOrigin, draftHostname }: Pick<Options, 'publicOrigin' | 'draftHostname'>,
) {
  if (!value) return undefined;

  let url: URL;
  try {
    url = new URL(value, `https://${draftHostname}`);
  } catch {
    return undefined;
  }

  if (url.host === draftHostname && url.pathname === OG_CARD_PATHNAME) {
    const publicUrl = new URL(url.pathname + url.search, publicOrigin);
    publicUrl.searchParams.delete('token');
    return publicUrl.toString();
  }

  return url.toString();
}
