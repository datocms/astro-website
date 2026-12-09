import { QuoteReviewFragment } from '~/components/Quote';
import { ResponsiveImageFragment } from '~/components/ResponsiveImage';
import { graphql } from '~/lib/datocms/graphql';
import { ShowcaseProjectUrlFragment } from '~/lib/datocms/gqlUrlBuilder/showcaseProject';
import type { ParamsToRecordIdFn } from '~/pages/api/normalize-structured-text/_utils/pathnameToRecordId';
import type { BuildSitemapUrlsFn } from '~/pages/sitemap.xml';

/** The fields of the OG card of the page (`~/lib/ogCards`). */
export const OgCardFragment = graphql(/* GraphQL */ `
  fragment FrameworkOgCardFragment on IntegrationRecord {
    logo {
      pngUrl: url(imgixParams: { fm: png, w: 720, h: 320, fit: max })
    }
  }
`);

/*
 * The CMS content of a framework page: the projects of the carousel (the
 * showcase projects that reference the integration records of the
 * framework, newest first) and the review of the quote.
 * The rest of the page is in src/data/cms-<framework>.ts.
 */
export const query = graphql(
  /* GraphQL */ `
    query CmsFramework($integrations: [String], $reviewId: ItemId) {
      integrations: allIntegrations(filter: { slug: { in: $integrations } }) {
        slug
        ...FrameworkOgCardFragment
        showcaseProjects: _allReferencingShowcaseProjects(orderBy: _createdAt_DESC, first: 12) {
          id
          _createdAt
          name
          partner {
            name
          }
          ...ShowcaseProjectUrlFragment
          image: mainImage {
            responsiveImage(imgixParams: { auto: format, w: 600, h: 400, fit: crop, crop: top }) {
              ...ResponsiveImageFragment
            }
          }
        }
      }
      review(filter: { id: { eq: $reviewId } }) {
        __typename
        ...QuoteReviewFragment
      }
    }
  `,
  [OgCardFragment, ResponsiveImageFragment, QuoteReviewFragment, ShowcaseProjectUrlFragment],
);

/** The slugs of the framework pages, in the order of the footer. */
export const slugs = ['astro-cms', 'nextjs-cms', 'nuxtjs-cms', 'svelte-cms'];

export const buildSitemapUrls: BuildSitemapUrlsFn = async () =>
  slugs.map((slug) => ({ url: `/cms/${slug}` }));

// A framework page has no record in the CMS: a link to it stays a URL.
export const paramsToRecordId: ParamsToRecordIdFn<{ slug: string }> = async () => undefined;
