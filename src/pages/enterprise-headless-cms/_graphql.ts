import { QuoteReviewFragment } from '~/components/Quote';
import { graphql } from '~/lib/datocms/graphql';

export const query = graphql(
  /* GraphQL */ `
    query EnterpriseHeadlessCmsPage {
      # The review of Severin Klaus (DEPT®). The quote closes the chapter on support.
      review(filter: { id: { eq: "IcdguI91QDOyM_KZs1izcw" } }) {
        __typename
        ...QuoteReviewFragment
      }
    }
  `,
  [QuoteReviewFragment],
);
