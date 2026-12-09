import { QuoteReviewFragment } from '~/components/Quote';
import { ResponsiveImageFragment } from '~/components/ResponsiveImage';
import type { FrameworkPage } from '~/data/cms';
import { graphql } from '~/lib/datocms/graphql';
import { ShowcaseProjectUrlFragment } from '~/lib/datocms/gqlUrlBuilder/showcaseProject';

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

/** The variables of the query for one framework page. */
export function queryVariables(page: FrameworkPage) {
  return { integrations: page.integrations, reviewId: page.reviewId };
}
