import { PlanFeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/planFeature';
import { graphql } from '~/lib/datocms/graphql';

export const PlanFeatureInlineFragment = graphql(
  /* GraphQL */ `
    fragment PlanFeatureInlineFragment on PlanFeatureRecord {
      name
      ...PlanFeatureUrlFragment
    }
  `,
  [PlanFeatureUrlFragment],
);
