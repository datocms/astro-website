import { ProductUpdateListFragment } from '~/components/ProductUpdateList';
import * as productUpdates from '~/data/product-updates';
import { executeQueryOutsideAstro } from '~/lib/datocms/executeQuery';
import { graphql } from '~/lib/datocms/graphql';
import type { BuildSitemapUrlsFn } from '~/pages/sitemap.xml';

/** One page of the index: the newest entries first. */
export const pageQuery = graphql(
  /* GraphQL */ `
    query ProductUpdatesPage($first: IntType!, $skip: IntType!) {
      entries: allChangelogEntries(
        first: $first
        skip: $skip
        orderBy: [_firstPublishedAt_DESC, _createdAt_DESC]
      ) {
        ...ProductUpdateListFragment
      }
      meta: _allChangelogEntriesMeta {
        count
      }
    }
  `,
  [ProductUpdateListFragment],
);

export const buildSitemapUrls: BuildSitemapUrlsFn = async (executeQueryOptions) => {
  const { meta } = await executeQueryOutsideAstro(
    graphql(/* GraphQL */ `
      query BuildSitemapUrls {
        meta: _allChangelogEntriesMeta {
          count
        }
      }
    `),
    executeQueryOptions,
  );

  const total = Math.ceil(meta.count / productUpdates.perPage);
  return Array.from({ length: Math.max(0, total - 1) }, (_, i) => `/product-updates/p/${i + 2}`);
};
