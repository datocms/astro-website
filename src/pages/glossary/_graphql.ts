import { graphql } from '~/lib/datocms/graphql';
import { AcademyChapterUrlFragment } from '~/lib/datocms/gqlUrlBuilder/academyChapter';
import { BlogPostUrlFragment } from '~/lib/datocms/gqlUrlBuilder/blogPost';
import { DocPageUrlFragment } from '~/lib/datocms/gqlUrlBuilder/docPage';
import { FeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/feature';

export const query = graphql(
  /* GraphQL */ `
    query Glossary {
      page: glossaryPage {
        seo: _seoMetaTags {
          tag
          attributes
          content
        }
      }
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
        }
        url
      }
    }
  `,
  [AcademyChapterUrlFragment, BlogPostUrlFragment, DocPageUrlFragment, FeatureUrlFragment],
);
