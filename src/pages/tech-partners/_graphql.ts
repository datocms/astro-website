import { TechPartnerUrlFragment } from '~/lib/datocms/gqlUrlBuilder/techPartner';
import { graphql } from '~/lib/datocms/graphql';

export const query = graphql(
  /* GraphQL */ `
    query allTechPartners {
      techPartners: allTechPartners(orderBy: position_ASC) {
        ...TechPartnerUrlFragment
        name
        slug
        logo {
          url
          alt
        }
        shortDescription {
          value
        }
        areasOfExpertise {
          name
        }
        technologies {
          name
        }
      }
    }
  `,
  [TechPartnerUrlFragment],
);
