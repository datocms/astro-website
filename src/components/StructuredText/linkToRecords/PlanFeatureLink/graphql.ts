import { PlanFeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/planFeature';
import { graphql } from '~/lib/datocms/graphql';

export const PlanFeatureLinkFragment = graphql(
  /* GraphQL */ `
    fragment PlanFeatureLinkFragment on PlanFeatureRecord {
      ...PlanFeatureUrlFragment
    }
  `,
  [PlanFeatureUrlFragment],
);
