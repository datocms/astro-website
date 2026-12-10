import { graphql } from '~/lib/datocms/graphql';
import { SectionsFragment } from './_sub/Sections';

export const query = graphql(
  /* GraphQL */ `
    query DocsHome {
      page: docsPage {
        ...SectionsFragment
      }
    }
  `,
  [SectionsFragment],
);
