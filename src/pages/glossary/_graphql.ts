import { graphql } from '~/lib/datocms/graphql';
import { AcademyChapterUrlFragment } from '~/lib/datocms/gqlUrlBuilder/academyChapter';
import { BlogPostUrlFragment } from '~/lib/datocms/gqlUrlBuilder/blogPost';
import { DocPageUrlFragment } from '~/lib/datocms/gqlUrlBuilder/docPage';
import { FeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/feature';
import { PlanFeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/planFeature';

export const query = graphql(
  /* GraphQL */ `
    query Glossary {
      entries: allGlossaryEntries(orderBy: title_ASC, first: 500) {
        id
        title
        description {
          value
        }
        link {
          __typename
          ...AcademyChapterUrlFragment
          ...BlogPostUrlFragment
          ...DocPageUrlFragment
          ...FeatureUrlFragment
          ...PlanFeatureUrlFragment
        }
        url
      }
    }
  `,
  [
    AcademyChapterUrlFragment,
    BlogPostUrlFragment,
    DocPageUrlFragment,
    FeatureUrlFragment,
    PlanFeatureUrlFragment,
  ],
);
