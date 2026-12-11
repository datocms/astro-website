/*
 * Product updates: the index (/product-updates, /product-updates/p/[n]) and
 * the page of one entry (/product-updates/[slug]). The entries
 * come from the changelog in DatoCMS, project "DatoCMS Website" (id 205):
 * this file has only the copy around them. The home shows the latest
 * entries in ProductUpdates (home.productUpdates).
 */

import type { HeroData } from '~/data/home';

// The SEO tags of the index. The title gets the suffix of the site.
export const seo = {
  title: 'Product updates',
  description:
    'Everything we ship, as soon as we ship it: new features, improvements, and fixes to DatoCMS.',
};

export const hero: HeroData = {
  label: 'Product updates',
  headline: 'What’s new?',
  subheadline: 'Everything we ship, as soon as we ship it.',
  face: 'cheer',
  buttons: [
    {
      label: 'Subscribe via RSS',
      href: '/product-changelog.xml',
      arrow: false,
    },
  ],
};

/**
 * The feed (/product-changelog.xml). `watchVideo` is the link below the
 * poster of a video: a feed reader does not play the video, thus the link
 * goes to the page of the entry.
 */
export const feed = {
  title: 'DatoCMS Product Changelog',
  description: 'Here we document our progress and announce product updates',
  watchVideo: 'Watch the video',
};

/** The labels of the links to the next and the previous entry, at the end of an entry. */
export const neighbours = { newer: 'Newer update', older: 'Older update' };

/** The number of entries on each page of the index. The rows have no content, thus a page holds many. */
export const perPage = 20;
