import { graphql } from '~/lib/datocms/graphql';

/**
 * A group of features, from the CMS. Enterprise has every feature. A feature
 * with a pricing hint gets the value of each plan from the limit of the hint.
 */
export const PlanComparisonFeatureGroupFragment = graphql(/* GraphQL */ `
  fragment PlanComparisonFeatureGroupFragment on PlanFeatureGroupRecord {
    id
    name
    features {
      id
      name
      description {
        value
      }
      tags
      moreDetailsUrl
      availableOnProfessionalPlan
      relatedPricingHint {
        apiId
      }
    }
  }
`);
